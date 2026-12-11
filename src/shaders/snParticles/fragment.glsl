varying float vAlpha;
varying float vSize;

// Same 5 stops as the logo (snLogo/fragment.glsl) and RAINBOW in
// js/videoSketch.js: dark purple -> dark blue -> teal -> light green -> yellow
vec3 sketchPalette(float t) {
    vec3 c0 = vec3(68.0, 1.0, 84.0) / 255.0;
    vec3 c1 = vec3(59.0, 82.0, 139.0) / 255.0;
    vec3 c2 = vec3(33.0, 145.0, 140.0) / 255.0;
    vec3 c3 = vec3(94.0, 201.0, 98.0) / 255.0;
    vec3 c4 = vec3(253.0, 231.0, 37.0) / 255.0;
    float s = clamp(t, 0.0, 1.0) * 4.0;
    vec3 col = mix(c0, c1, clamp(s, 0.0, 1.0));
    col = mix(col, c2, clamp(s - 1.0, 0.0, 1.0));
    col = mix(col, c3, clamp(s - 2.0, 0.0, 1.0));
    col = mix(col, c4, clamp(s - 3.0, 0.0, 1.0));
    return col;
}

void main() {
    // Soft circular glow
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float glow = 1.0 - smoothstep(0.0, 0.5, d);
    glow = pow(glow, 1.8);

    // Like the background dot grid: bigger = further along the palette.
    // vSize goes 0.6 (small / fading) -> 1.0 (full size), so small particles
    // are dark purple and full-size ones are yellow.
    float t = (vSize - 0.6) / 0.4;
    // core sits a little further along the palette than the edge, for a glow
    vec3 color = sketchPalette(t + (0.5 - d) * 0.3);

    gl_FragColor = vec4(color, glow * vAlpha * 0.85);
}
