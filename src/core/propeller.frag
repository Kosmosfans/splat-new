uniform float uTime;
varying vec2 vUv;

const float PI = 3.14159;

void main() {
    vec2 uv = vUv * 2.0 - 1.0;
    float r = length(uv);

    // Use alpha for smooth circular falloff instead of hard discard
    float circularMask = 1.0 - smoothstep(0.95, 1.0, r);

    // -pi ~ pi
    float theta = atan(uv.y, uv.x);

    // propeller rotation
    theta += uTime * 25.0;

    // -1 ~ 1
    theta = fract(theta / PI);

    float arc = 1.0 - abs(abs(theta) - 0.5);

    // Create propeller blur effect
    float blur = smoothstep(0.9 - r * r * 0.1, 1.0, arc) * 0.3;

    // Add ring effect at the edge
    float ring = smoothstep(0.85, 1.0, r) * 0.2;
    
    vec3 color = vec3(blur + ring);
    float alpha = (blur + ring) * circularMask * 0.5; // Use computed intensity for alpha
    gl_FragColor = vec4(color, alpha * 2.);
}