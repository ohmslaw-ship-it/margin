export async function loadGoogleFont(
  family: string,
  text: string,
): Promise<ArrayBuffer> {
  const cssUrl = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}&text=${encodeURIComponent(text)}`;
  const css = await fetch(cssUrl).then((res) => res.text());

  const match = css.match(
    /src:\s*url\(([^)]+)\)\s*format\(['"](?:opentype|truetype)['"]\)/,
  );

  if (!match?.[1]) {
    throw new Error(
      `loadGoogleFont: no font URL found in Google Fonts CSS for family "${family}"`,
    );
  }

  const fontUrl = match[1].replace(/^['"]|['"]$/g, "");
  return fetch(fontUrl).then((res) => res.arrayBuffer());
}