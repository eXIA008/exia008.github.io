const VERTEX = `#version 300 es
in vec2 corner;
uniform float extent;
out vec2 p;
void main() {
  p = corner * extent;
  gl_Position = vec4(corner, 0.0, 1.0);
}`

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D dayMap;
uniform sampler2D nightMap;
uniform mat3 toEarth;
uniform vec3 sun;
uniform float pixel;
in vec2 p;
out vec4 color;

const float PI = 3.14159265;

vec3 surface(sampler2D map, vec2 uv, vec2 dx, vec2 dy) {
  return textureGrad(map, uv, dx, dy).rgb;
}

void main() {
  float r = length(p);
  float z = sqrt(max(1.0 - r * r, 0.0));
  vec3 normal = vec3(p, z);
  vec3 e = toEarth * normal;
  vec2 uv = vec2(atan(e.x, e.z) / (2.0 * PI) + 0.5, 0.5 - asin(clamp(e.y, -1.0, 1.0)) / PI);
  vec2 dx = dFdx(uv);
  vec2 dy = dFdy(uv);
  dx.x -= round(dx.x);
  dy.x -= round(dy.x);

  float light = dot(normal, sun);
  vec3 night = surface(nightMap, uv, dx, dy);
  float glow = dot(night, vec3(0.3, 0.59, 0.11));
  night = mix(glow * vec3(0.5, 0.85, 1.6), glow * (0.85 + 1.5 * glow) * vec3(1.35, 1.0, 0.62), smoothstep(0.14, 0.4, glow));
  vec3 day = surface(dayMap, uv, dx, dy) * (0.12 + 1.25 * max(light, 0.0));
  vec3 ground = mix(night, day, smoothstep(-0.1, 0.22, light));

  float rim = pow(1.0 - z, 3.0);
  ground += vec3(0.36, 0.62, 1.0) * rim * (0.12 + 0.95 * smoothstep(-0.35, 0.5, light));
  ground += vec3(0.95, 0.38, 0.12) * exp(-pow((light - 0.02) / 0.09, 2.0)) * 0.05;

  float disc = 1.0 - smoothstep(1.0 - pixel, 1.0 + pixel, r);
  float edgeLight = dot(normalize(p + 1e-5), sun.xy);
  float air = exp(-max(r - 1.0, 0.0) * 34.0) * smoothstep(-0.3, 0.8, edgeLight) * 0.55;
  vec3 haze = vec3(0.4, 0.66, 1.0) * air;
  color = vec4(mix(haze, ground, disc), mix(air, 1.0, disc));
}`

const RAD = Math.PI / 180
const NIGHT_SUN = [0.74, 0.5, -0.36]
const DAY_SUN = [-0.42, 0.42, 0.8]

const compile = (gl, type, source) => {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  return shader
}

const loadTexture = async (gl, url, signal) => {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`${url} answered ${response.status}`)
  const bitmap = await createImageBitmap(await response.blob())
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  bitmap.close()
  return texture
}

export const EXTENT = 1.12

export const project = (place, view) => {
  const lat = place.lat * RAD
  const lon = (place.lon - view.lon) * RAD
  const tilt = view.lat * RAD
  return {
    x: Math.cos(lat) * Math.sin(lon),
    y: Math.sin(lat) * Math.cos(tilt) - Math.cos(lat) * Math.cos(lon) * Math.sin(tilt),
    z: Math.sin(lat) * Math.sin(tilt) + Math.cos(lat) * Math.cos(lon) * Math.cos(tilt),
  }
}

export const createGlobe = async (canvas, { day, night, signal }) => {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false })
  if (!gl) return null

  const program = gl.createProgram()
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX))
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT))
  gl.linkProgram(program)

  const [dayMap, nightMap] = await Promise.all([loadTexture(gl, day, signal), loadTexture(gl, night, signal)])
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null

  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const corner = gl.getAttribLocation(program, "corner")
  gl.enableVertexAttribArray(corner)
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)

  gl.activeTexture(gl.TEXTURE0)
  gl.bindTexture(gl.TEXTURE_2D, dayMap)
  gl.activeTexture(gl.TEXTURE1)
  gl.bindTexture(gl.TEXTURE_2D, nightMap)

  const uniform = (name) => gl.getUniformLocation(program, name)
  const toEarth = uniform("toEarth")
  const sun = uniform("sun")
  const pixel = uniform("pixel")
  gl.uniform1i(uniform("dayMap"), 0)
  gl.uniform1i(uniform("nightMap"), 1)
  gl.uniform1f(uniform("extent"), EXTENT)

  return ({ lon, lat, daylight }) => {
    const size = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio, 2))
    if (canvas.width !== size) {
      canvas.width = size
      canvas.height = size
    }
    const [sl, cl, st, ct] = [Math.sin(lon * RAD), Math.cos(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD)]
    const direction = NIGHT_SUN.map((from, i) => from + (DAY_SUN[i] - from) * daylight)
    const length = Math.hypot(...direction)
    gl.viewport(0, 0, size, size)
    gl.uniformMatrix3fv(toEarth, false, [cl, 0, -sl, -st * sl, ct, -st * cl, ct * sl, st, ct * cl])
    gl.uniform3fv(sun, direction.map((v) => v / length))
    gl.uniform1f(pixel, (2 * EXTENT) / size)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}
