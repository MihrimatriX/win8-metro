/** PC settings → Privacy. Apps ask here before they touch the camera, the microphone or the location. */
export type Sensor = "location" | "camera" | "mic";
export type Privacy = Record<Sensor, boolean>;
export const ALLOW_ALL: Privacy = { location: true, camera: true, mic: true };

let current = ALLOW_ALL;
/** The OS provider mirrors the saved preference here, so plain functions can read it too. */
export function setPrivacy(p: Privacy) {
  current = p;
}
/** Throws the browser's own "not allowed" error when the switch is off, so apps show their usual message. */
export function requireSensor(s: Sensor) {
  if (!current[s]) throw new DOMException("Turned off in PC settings", "NotAllowedError");
}
