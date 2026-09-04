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

/** Tall vertical oval: bloom → rose on a petal field (#FFE9F0). */
export const SUNRISE_SKSL = `
uniform float2 size;
half4 main(float2 xy) {
  float2 uv = xy / size;
  half3 petal = half3(1.00, 0.914, 0.941);
  half3 bloom = half3(0.973, 0.698, 0.847);
  half3 field = mix(petal, bloom, smoothstep(0.0, 1.0, uv.y) * 0.35);

  float2 c = float2(0.50, 0.46);
  float2 p = (uv - c) / float2(0.22, 0.78);
  float d = length(p);
  float core = exp(-d * d * 1.35);
  float halo = exp(-d * d * 0.42);
  float falloff = 1.0 - smoothstep(0.62, 1.22, d);
  float mask = clamp((core + halo * 0.82) * falloff, 0.0, 1.0);

  float t = clamp((uv.y - 0.04) / 0.82, 0.0, 1.0);
  half3 rose = half3(0.914, 0.294, 0.412);
  half3 warm = mix(bloom, rose, smoothstep(0.18, 0.82, t));
  return half4(mix(field, warm, mask), 1.0);
}
`;

export const TIDE_SKSL = `
uniform float2 size;
half4 main(float2 xy) {
  float2 uv = xy / size;
  half3 ink = half3(0.184, 0.184, 0.184);
  half3 rose = half3(0.914, 0.294, 0.412);
  half3 bloom = half3(0.973, 0.698, 0.847);
  half3 field = mix(ink, rose, smoothstep(0.15, 0.85, uv.y) * 0.55);
  field = mix(field, bloom, smoothstep(0.55, 1.0, uv.y) * 0.28);

  float2 foamP = (uv - float2(0.82, 0.10)) / float2(0.55, 0.42);
  float foam = exp(-dot(foamP, foamP) * 1.1);
  float2 wellP = (uv - float2(0.12, 0.92)) / float2(0.50, 0.45);
  float well = exp(-dot(wellP, wellP) * 1.2);

  field = mix(field, bloom, foam * 0.42);
  field = mix(field, ink, well * 0.55);
  return half4(field, 1.0);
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
 * Liquid glass: a clear window onto the page wash, with Snell's-law
 * refraction and chromatic fringe only at the optical rim.
 */
export const LIQUID_GLASS_SKSL = `
uniform float2 size;
uniform float2 origin;
uniform float2 backdropSize;
uniform float radius;
uniform float4 tint;
uniform float frostAmount;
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
half3 sampleBg(float2 world) {
  return sunriseColor(world, backdropSize);
}
half3 sampleFrost(float2 world) {
  float s = 12.0;
  half3 c = sampleBg(world) * 2.0;
  c += sampleBg(world + float2(s, 0.0));
  c += sampleBg(world + float2(-s, 0.0));
  c += sampleBg(world + float2(0.0, s));
  c += sampleBg(world + float2(0.0, -s));
  c += sampleBg(world + float2(s, s) * 0.7);
  c += sampleBg(world + float2(-s, -s) * 0.7);
  return c / 8.0;
}
half4 calculateLiquidGlass(float sd, float2 g, float2 fragCoord) {
  const float lightIntensity = 0.78;
  const float lightAngle = 0.70;
  float thickness = 18.0;
  float3 normal = getNormal(sd, g, thickness);
  float3 incident = float3(0.0, 0.0, -1.0);
  float3 refractVec = refract(incident, normal, 1.0 / 1.52);
  float h = height(sd, thickness);
  float denom = max(dot(float3(0.0, 0.0, -1.0), refractVec), 0.001);
  float refractLength = (h + thickness * 14.0) / denom;
  float inside = max(-sd, 0.0);
  float edge = 1.0 - smoothstep(0.0, 30.0, inside);
  float lip = 1.0 - smoothstep(0.0, 10.0, inside);
  float edge2 = edge * edge;
  float refraction = edge2 * 6.4;
  float2 coord = fragCoord + refractVec.xy * refractLength * (refraction * 0.11);
  float2 n2 = normalize(g + float2(0.0001, 0.0));
  float2 chroma = n2 * (22.0 * edge2 + 10.0 * lip);
  float2 world = origin + coord;
  half3 sharp = half3(
    sampleBg(world - chroma).r,
    sampleBg(world).g,
    sampleBg(world + chroma).b
  );
  half3 frosted = sampleFrost(world);
  float frost = lip * 0.62 * frostAmount;
  half3 color = mix(sharp, frosted, frost);
  color = mix(color, tint.rgb, tint.a * mix(0.35, 1.0, edge));
  float rim = pow(1.0 - abs(normal.z), 1.45) * edge;
  float2 lightDir = float2(cos(lightAngle), -sin(lightAngle));
  float lighting = max(dot(n2, lightDir), 0.0) * lightIntensity * rim;
  color += half3(lighting, lighting, lighting);
  color += half3(0.55, 0.72, 0.88) * lip * 0.22;
  color += half3(1.0, 0.96, 0.94) * pow(max(dot(n2, lightDir), 0.0), 8.0) * edge2 * 0.35;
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
