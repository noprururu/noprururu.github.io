// --- クォータニオン（四元数）クラス ---
class Quaternion {
constructor(w = 1, x = 0, y = 0, z = 0) {
this.w = w;
this.x = x;
this.y = y;
this.z = z;

}

multiply(q) {
return new Quaternion(
this.w * q.w - this.x * q.x - this.y * q.y - this.z * q.z,
this.w * q.x + this.x * q.w + this.y * q.z - this.z * q.y,
this.w * q.y - this.x * q.z + this.y * q.w + this.z * q.x,
this.w * q.z + this.x * q.y - this.y * q.x + this.z * q.w
);

}

static fromAxisAngle(axis, angle) {
const halfAngle = angle / 2;
const sin = Math.sin(halfAngle);
const len = Math.hypot(axis.x, axis.y, axis.z);
const ax = axis.x / len;
const ay = axis.y / len;
const az = axis.z / len;
return new Quaternion(Math.cos(halfAngle), ax * sin, ay * sin, az * sin);

}

rotateVector(v) {
const p = new Quaternion(0, v.x, v.y, v.z);
const conj = new Quaternion(this.w, -this.x, -this.y, -this.z);
const rotated = this.multiply(p).multiply(conj);
return { x: rotated.x, y: rotated.y, z: rotated.z };

}

}

// --- 球体の点を生成 ---
const points = [];
const numLatitudes = 25;
const numLongitudes = 25;
const radius = 220;

for (let i = 0; i <= numLatitudes; i++) {
const lat = (i * Math.PI) / numLatitudes - Math.PI / 2;
const cosLat = Math.cos(lat);
const sinLat = Math.sin(lat);

for (let j = 0; j < numLongitudes; j++) {
const lon = (j * 2 * Math.PI) / numLongitudes;
const cosLon = Math.cos(lon);
const sinLon = Math.sin(lon);

points.push({
x: radius * cosLat * cosLon,
y: radius * sinLat,
z: radius * cosLat * sinLon

});

}

}

// --- アニメーション設定 ---
let currentRotation = new Quaternion(0, -1, 0, 0);
const rotationAxis = { x: 0, y: 1, z: 0 };
const rotationSpeed = 0.000849; // 1.5倍速（元の0.000566 × 1.5）
const deltaRotation = Quaternion.fromAxisAngle(rotationAxis, rotationSpeed);

function spherefunc(canvas, ctx) {
function animate() {
ctx.fillStyle = 'rgba(13, 14, 21, 0.2)';
ctx.fillRect(0, 0, canvas.width, canvas.height);

const centerX = canvas.width / 2;
const centerY = canvas.height / 2 + 188;
const fov = 400;

currentRotation = currentRotation.multiply(deltaRotation);

points.forEach(p => {
const rotated = currentRotation.rotateVector(p);
const cameraZ = 500;
const zPos = rotated.z + cameraZ;

if (zPos > 0) {
const scale = fov / zPos;
const projX = centerX + rotated.x * scale;
const projY = centerY + rotated.y * scale;
const size = Math.max(0.5, scale * 1.2);
const alpha = Math.min(1, Math.max(0.1, (rotated.z + radius) / (radius * 2)));

ctx.beginPath();
ctx.arc(projX, projY, size, 0, Math.PI * 2);
ctx.fillStyle = `rgba(0, 120, 165, ${alpha * 0.8})`;
ctx.fill();

}

});

requestAnimationFrame(animate);

}

animate();

}