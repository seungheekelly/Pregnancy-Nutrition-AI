import { ScrollViewStyleReset } from 'expo-router/html';
import type { ReactNode } from 'react';

// This file is web-only and used to configure the root HTML for every
// web page during static rendering.
// The contents of this function only run in Node.js environments and
// do not have access to the DOM or browser APIs.
export default function Root({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover" />

        {/*
          Disable body scrolling on web. This makes ScrollView components work closer to how they do on native.
          However, body scrolling is often nice to have for mobile web. If you want to enable it, remove this line.
        */}
        <ScrollViewStyleReset />

        {/* Using raw CSS styles as an escape-hatch to ensure the background color never flickers in dark-mode. */}
        <style dangerouslySetInnerHTML={{ __html: responsiveBackground }} />
        {/* Add any additional <head> elements that you want globally available on web... */}
      </head>
      <body>{children}</body>
    </html>
  );
}

const responsiveBackground = `
html, body, #root {
  height: 100%;
  margin: 0;
  padding: 0;
}
body {
  background-color: #FAF8F5;
  overflow: auto;
}
#root {
  display: flex;
  flex: 1;
  min-height: 100%;
}
@media (min-width: 768px) {
  body {
    background-color: #D4CFC7;
  }
}
@media (prefers-color-scheme: dark) {
  body {
    background-color: #3D3832;
  }
}
.thin-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: rgba(89, 70, 61, 0.35) transparent;
}
.thin-scrollbar::-webkit-scrollbar {
  width: 2px;
}
.thin-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.thin-scrollbar::-webkit-scrollbar-thumb {
  background-color: rgba(89, 70, 61, 0.35);
  border-radius: 999px;
}`;
