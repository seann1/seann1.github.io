varying vec3 vNormal;
varying vec3 vPosition;
varying float vNoise;

uniform vec3 uBaseColor;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform float uRimStrength;
uniform int uPalette; // 0 = rainbow, 1 = background sketch palette
uniform float uSteps; // terrace levels per unit of height (same as the vertex shader)

// hue 0..1 -> fully saturated RGB
vec3 hue2rgb(float h) {
    vec3 k = abs(fract(h + vec3(0.0, 2.0 / 3.0, 1.0 / 3.0)) * 6.0 - 3.0) - 1.0;
    return clamp(k, 0.0, 1.0);
}

// Same 5 stops as RAINBOW in js/videoSketch.js (the mouse-follow dot grid):
// dark purple -> dark blue -> teal -> light green -> yellow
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
    vec3 normal = normalize(vNormal);
    vec3 lightDir = normalize(uLightDir);
    vec3 viewDir = normalize(-vPosition);

    float diff = max(dot(normal, lightDir), 0.0);

    vec3 halfDir = normalize(lightDir + viewDir);
    float spec = pow(max(dot(normal, halfDir), 0.0), 64.0);

    float rim = 1.0 - max(dot(viewDir, normal), 0.0);
    rim = pow(rim, 3.0) * uRimStrength;

    // Snap the height to the same terrace levels as the vertex shader, so each
    // step is one flat color. Done per pixel for crisp band edges.
    float levels = vNoise * uSteps + 0.5;
    float stepped = floor(levels) / uSteps;

    // Color by height: lowest step = start of the palette, highest = end.
    // vNoise rarely reaches +/-1, so stretch +/-0.5 to the full range.
    float heightT = clamp(stepped / 0.5 * 0.5 + 0.5, 0.0, 1.0);
    vec3 baseColor = uPalette == 1
        ? sketchPalette(heightT)       // dark purple (low) -> yellow (high)
        : hue2rgb(heightT * 0.8);      // red (low) -> violet (high); 0.8 stops before wrapping to red

    vec3 ambient = baseColor * 0.2;
    vec3 diffuse = baseColor * uLightColor * diff;
    vec3 specular = uLightColor * spec * 0.5;
    vec3 rimColor = vec3(0.92, 0.92, 0.92) * rim;

    vec3 color = ambient + diffuse + specular + rimColor;

    // Topography lines where one step meets the next. fwidth keeps them
    // about 1.5px wide at any zoom.
    float distToEdge = min(fract(levels), 1.0 - fract(levels));
    float line = 1.0 - smoothstep(0.0, fwidth(levels) * 1.5, distToEdge);
    color = mix(color, color * 0.2, line);

    gl_FragColor = vec4(color, 1.0);
}
