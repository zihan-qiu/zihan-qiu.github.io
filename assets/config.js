/* Black Box 04：固定中心、180°柔和转头、两件落地的发光影像实体。
 * 世界单位可理解为米；x/z 决定实体在地面的落点，底部自动贴地。
 * yaw 单位为度，0朝+Z；不强制朝向观众。scale 同时缩放实体与屏幕。
 * encounterBrightness 为恒定微光，无鼠标光束、悬停显影、停留锁定。
 * camera 的位置在遇见模式始终是 (0, eyeHeight, 0)。
 * approachSeconds/returnSeconds 控制连续靠近与返回；viewFill 控制近看占比。
 * 修改本文件后刷新即可。原来的房间、行走与 depth 层级参数已移除。
 */
window.BLACK_BOX_CONFIG = {
  "camera": {
    "eyeHeight": 1.65,
    "fov": 58,
    "initialYaw": 0,
    "totalViewingAngle": 180,
    "yawSoftZone": 22,
    "rotationSmoothing": 0.12,
    "maxHorizontalFov": 90,
    "initialPitch": -7,
    "minPitch": -16,
    "maxPitch": 2
  },
  "dragSensitivity": 0.003,
  "encounterBrightness": 0.24,
  "viewingBrightness": 1,
  "screenWidth": 1.65,
  "bodyDepth": 0.32,
  "bezel": 0.035,
  "floorLightIntensity": 1.25,
  "floorLightRadius": 3.5,
  "bodyBrightness": 0.24,
  "approachSeconds": 2.8,
  "returnSeconds": 2.4,
  "viewFill": 0.84,
  "randomStart": true,
  "randomStartRange": [
    0.12,
    0.72
  ],
  "loop": true,
  "pixelRatioCap": 1.75,
  "work1": {
    "title": "Pekingese Dog",
    "year": 2026,
    "source": "https://vz-dff6e087-819.b-cdn.net/777be263-6aeb-449d-8b1e-a027c93dfe80/playlist.m3u8",
    "poster": "https://vz-dff6e087-819.b-cdn.net/777be263-6aeb-449d-8b1e-a027c93dfe80/thumbnail.jpg",
    "watchUrl": "https://player.mediadelivery.net/play/751886/777be263-6aeb-449d-8b1e-a027c93dfe80",
    "x": -4.8,
    "z": -2.8,
    "yaw": 42,
    "scale": 1
  },
  "work2": {
    "title": "Untitled (Cradle)",
    "year": 2025,
    "source": "https://vz-dff6e087-819.b-cdn.net/9a969fcf-67cc-40a8-9fbe-505cb47c45f5/playlist.m3u8",
    "poster": "https://vz-dff6e087-819.b-cdn.net/9a969fcf-67cc-40a8-9fbe-505cb47c45f5/thumbnail.jpg",
    "watchUrl": "https://player.mediadelivery.net/play/751886/9a969fcf-67cc-40a8-9fbe-505cb47c45f5",
    "x": 5.1,
    "z": -2.2,
    "yaw": -49,
    "scale": 1
  }
};
