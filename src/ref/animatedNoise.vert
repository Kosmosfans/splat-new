// Standard vertex shader for a basic plane
attribute vec3 position;
attribute vec2 uv;

// Babylon.js provides these uniforms automatically
uniform mat4 worldViewProjection;

// Output to fragment shader
varying vec2 vUv;

void main() {
    vUv = uv;
    gl_Position = worldViewProjection * vec4(position, 1.0);
}