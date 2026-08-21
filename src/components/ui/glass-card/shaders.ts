/** Shared rounded-box SDF (SkSL). */
export const SD_ROUND_BOX = `
float sdRoundBox(float2 p, float2 b, float r) {
  float2 q = abs(p) - b + float2(r, r);
  return min(max(q.x, q.y), 0.0) + length(max(q, float2(0.0, 0.0))) - r;
}
`;

/**
 * Grayscale height / normal map shaped like the card.
 * Center is 0.5 (no displacement). Edges are brighter; R/G encode the rim normal.
 */
export const DISPLACEMENT_MAP_SKSL = `
uniform float2 size;
uniform float radius;
uniform float rimWidth;
${SD_ROUND_BOX}
float heightAt(float2 xy) {
  float2 halfSize = size * 0.5;
  float2 p = xy - halfSize;
  float r = min(radius, min(halfSize.x, halfSize.y) - 0.5);
  float d = sdRoundBox(p, halfSize, r);
  float inside = max(-d, 0.0);
  float rim = 1.0 - smoothstep(0.0, rimWidth, inside);
  return mix(0.5, 1.0, rim);
}
half4 main(float2 xy) {
  float hL = heightAt(xy - float2(1.0, 0.0));
  float hR = heightAt(xy + float2(1.0, 0.0));
  float hU = heightAt(xy - float2(0.0, 1.0));
  float hD = heightAt(xy + float2(0.0, 1.0));
  float h = heightAt(xy);
  float nx = clamp((hR - hL) * rimWidth, -1.0, 1.0);
  float ny = clamp((hD - hU) * rimWidth, -1.0, 1.0);
  return half4(nx * 0.5 + 0.5, ny * 0.5 + 0.5, h, 1.0);
}
`;

/**
 * Image-filter RuntimeShader: diagonal sheen + 1–2px chromatic aberration at the rim.
 * `uniform shader image` is bound to the filtered backdrop.
 */
export const SHEEN_RUNTIME_SKSL = `
uniform shader image;
uniform float2 size;
uniform float radius;
uniform float aberration;
${SD_ROUND_BOX}
half4 main(float2 xy) {
  float2 uv = xy / size;
  float highlight = pow(max(1.0 - (uv.x * 0.72 + uv.y * 0.55), 0.0), 1.65) * 0.30;
  float2 halfSize = size * 0.5;
  float2 p = xy - halfSize;
  float r = min(radius, min(halfSize.x, halfSize.y) - 0.5);
  float d = sdRoundBox(p, halfSize, r);
  float edge = 1.0 - smoothstep(0.0, 5.0, max(-d, 0.0));
  float2 dir = p / max(length(p), 0.001);
  float2 off = dir * aberration * edge;
  float cr = image.eval(xy + off).r;
  float cg = image.eval(xy).g;
  float cb = image.eval(xy - off).b;
  float ca = image.eval(xy).a;
  return half4(cr + highlight, cg + highlight, cb + highlight, ca);
}
`;

/** Overlay sheen when RuntimeShader image filters are unavailable (web). */
export const SHEEN_OVERLAY_SKSL = `
uniform float2 size;
uniform float radius;
${SD_ROUND_BOX}
half4 main(float2 xy) {
  float2 uv = xy / size;
  float highlight = pow(max(1.0 - (uv.x * 0.72 + uv.y * 0.55), 0.0), 1.65);
  float2 halfSize = size * 0.5;
  float2 p = xy - halfSize;
  float r = min(radius, min(halfSize.x, halfSize.y) - 0.5);
  float d = sdRoundBox(p, halfSize, r);
  float edge = 1.0 - smoothstep(0.0, 4.5, max(-d, 0.0));
  float alpha = highlight * 0.22 + edge * 0.10;
  half3 rim = mix(half3(1.0, 0.92, 0.95), half3(0.72, 0.90, 1.0), clamp(uv.x, 0.0, 1.0));
  half3 rgb = mix(half3(1.0, 1.0, 1.0), rim, edge);
  return half4(rgb * alpha, alpha);
}
`;

export const SUNRISE_SKSL = `
uniform float2 size;
half4 main(float2 xy) {
  float2 uv = xy / size;
  float2 p = (uv - float2(0.50, 0.48)) / float2(0.46, 0.40);
  float oval = 1.0 - smoothstep(0.28, 1.12, length(p));
  float t = clamp((uv.x + uv.y) * 0.5, 0.0, 1.0);
  half3 yellow = half3(1.0, 0.965, 0.761);
  half3 blush = half3(1.0, 0.722, 0.604);
  half3 orange = half3(0.949, 0.361, 0.157);
  half3 warm = mix(mix(yellow, blush, smoothstep(0.22, 0.55, t)), orange, smoothstep(0.48, 1.0, t));
  half3 sky = half3(0.851, 0.933, 0.973);
  return half4(mix(sky, warm, oval), 1.0);
}
`;

/** Box-blur wrapper so `blurredInput` is a real pre-blurred child shader. */
export const BLURRED_INPUT_SKSL = `
uniform shader image;
uniform float blurStrength;
half4 main(float2 xy) {
  float s = max(blurStrength, 1.0);
  half4 c = image.eval(xy) * 4.0;
  c += image.eval(xy + float2(s, 0.0));
  c += image.eval(xy + float2(-s, 0.0));
  c += image.eval(xy + float2(0.0, s));
  c += image.eval(xy + float2(0.0, -s));
  c += image.eval(xy + float2(s, s) * 0.7);
  c += image.eval(xy + float2(-s, s) * 0.7);
  c += image.eval(xy + float2(s, -s) * 0.7);
  c += image.eval(xy + float2(-s, -s) * 0.7);
  return c / 12.0;
}
`;

/**
 * Liquid glass RuntimeEffect (Shader 1).
 * Samples `input` + `blurredInput` with SDF refraction, dispersion, frost, and rim light.
 */
export const LIQUID_GLASS_SKSL = `
uniform shader srcImage;
uniform shader blurredInput;
uniform float2 size;
uniform float radius;
${SD_ROUND_BOX}
float sdf(float2 xy) {
  float2 halfSize = size * 0.5;
  float2 p = xy - halfSize;
  float r = min(radius, min(halfSize.x, halfSize.y) - 0.5);
  return sdRoundBox(p, halfSize, r);
}
float2 calculateGradient(float2 p) {
  const float epsilon = 1.0;
  float dx = sdf(p + float2(epsilon, 0.0)) - sdf(p - float2(epsilon, 0.0));
  float dy = sdf(p + float2(0.0, epsilon)) - sdf(p - float2(0.0, epsilon));
  return float2(dx, dy) / (2.0 * epsilon);
}
float3 getNormal(float sd, float2 gradient, float thickness) {
  float n_cos = max(thickness + sd, 0.0) / thickness;
  float n_sin = sqrt(max(1.0 - n_cos * n_cos, 0.0));
  return normalize(float3(gradient.x * n_cos, gradient.y * n_cos, n_sin));
}
float height(float sd, float thickness) {
  if (sd >= 0.0) {
    return 0.0;
  }
  if (sd < -thickness) {
    return thickness;
  }
  float x = thickness + sd;
  return sqrt(max(thickness * thickness - x * x, 0.0));
}
half4 calculateLiquidGlass(float sd, float2 g, float2 fragCoord) {
  const float lightIntensity = 0.5;
  const float lightAngle = 0.785398;
  const float refractionIntensity = 2.0;
  const float dispersionStrength = 0.5;
  const float blurStrength = 10.0;

  float thickness = 10.0;
  float3 normal = getNormal(sd, g, thickness);
  float3 incident = float3(0.0, 0.0, -1.0);
  float3 refractVec = refract(incident, normal, 1.0 / 1.5);
  float h = height(sd, thickness);
  float baseHeight = thickness * 8.0;
  float denom = max(dot(float3(0.0, 0.0, -1.0), refractVec), 0.001);
  float refractLength = (h + baseHeight) / denom;
  float2 coord = fragCoord + refractVec.xy * refractLength * (refractionIntensity * 0.08);

  float2 chroma = normalize(g + float2(0.0001, 0.0)) * dispersionStrength * 6.0;
  float frost = clamp(blurStrength / 20.0, 0.0, 0.85);

  float rCh = mix(srcImage.eval(coord - chroma).r, blurredInput.eval(coord - chroma).r, frost);
  float gCh = mix(srcImage.eval(coord).g, blurredInput.eval(coord).g, frost);
  float bCh = mix(srcImage.eval(coord + chroma).b, blurredInput.eval(coord + chroma).b, frost);
  half3 color = half3(rCh, gCh, bCh);

  float2 lightDir = float2(cos(lightAngle), -sin(lightAngle));
  float2 n2 = normalize(g + float2(0.0001, 0.0));
  float rim = pow(1.0 - abs(normal.z), 2.0);
  float lighting = max(dot(n2, lightDir), 0.0) * lightIntensity * rim;
  color += half3(lighting, lighting, lighting);
  return half4(color, 1.0);
}
half4 main(float2 fragCoord) {
  float d = sdf(fragCoord);
  float2 g = calculateGradient(fragCoord);
  float aa = 1.0 - smoothstep(-1.2, 1.2, d);
  if (aa <= 0.001) {
    return half4(0.0, 0.0, 0.0, 0.0);
  }
  half4 glass = calculateLiquidGlass(d, g, fragCoord);
  return half4(glass.rgb * aa, aa);
}
`;
