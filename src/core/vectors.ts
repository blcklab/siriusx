import type { EquatorialCoordinate } from "../types.js";
import { clamp, degreesToRadians, normalizeDegrees, radiansToDegrees } from "./angles.js";

export type Vector3 = readonly [x: number, y: number, z: number];
export type Matrix3 = readonly [Vector3, Vector3, Vector3];

export function equatorialToVector(coordinate: EquatorialCoordinate): Vector3 {
  const rightAscension = degreesToRadians(coordinate.rightAscensionDegrees);
  const declination = degreesToRadians(coordinate.declinationDegrees);
  const cosDeclination = Math.cos(declination);
  return [
    cosDeclination * Math.cos(rightAscension),
    cosDeclination * Math.sin(rightAscension),
    Math.sin(declination),
  ];
}

export function vectorToEquatorial(vector: Vector3): EquatorialCoordinate {
  const length = Math.hypot(vector[0], vector[1], vector[2]);
  if (length === 0) {
    throw new RangeError("Cannot convert a zero-length vector to sky coordinates.");
  }
  const x = vector[0] / length;
  const y = vector[1] / length;
  const z = vector[2] / length;
  return {
    rightAscensionDegrees: normalizeDegrees(radiansToDegrees(Math.atan2(y, x))),
    declinationDegrees: radiansToDegrees(Math.asin(clamp(z, -1, 1))),
  };
}

export function multiplyMatrixVector(matrix: Matrix3, vector: Vector3): Vector3 {
  return [
    matrix[0][0] * vector[0] + matrix[0][1] * vector[1] + matrix[0][2] * vector[2],
    matrix[1][0] * vector[0] + matrix[1][1] * vector[1] + matrix[1][2] * vector[2],
    matrix[2][0] * vector[0] + matrix[2][1] * vector[1] + matrix[2][2] * vector[2],
  ];
}

export function multiplyMatrices(left: Matrix3, right: Matrix3): Matrix3 {
  const row = (r: number): Vector3 => [
    left[r]![0] * right[0][0] + left[r]![1] * right[1][0] + left[r]![2] * right[2][0],
    left[r]![0] * right[0][1] + left[r]![1] * right[1][1] + left[r]![2] * right[2][1],
    left[r]![0] * right[0][2] + left[r]![1] * right[1][2] + left[r]![2] * right[2][2],
  ];
  return [row(0), row(1), row(2)];
}

export function rotationX(angle: number): Matrix3 {
  const sine = Math.sin(angle);
  const cosine = Math.cos(angle);
  return [[1, 0, 0], [0, cosine, sine], [0, -sine, cosine]];
}

export function rotationZ(angle: number): Matrix3 {
  const sine = Math.sin(angle);
  const cosine = Math.cos(angle);
  return [[cosine, sine, 0], [-sine, cosine, 0], [0, 0, 1]];
}
