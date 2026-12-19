/*
 * Copyright (c) 2015 cannon.js Authors
 *
 * Permission is hereby granted, free of charge, to any person
 * obtaining a copy of this software and associated documentation
 * files (the "Software"), to deal in the Software without
 * restriction, including without limitation the rights to use, copy,
 * modify, merge, publish, distribute, sublicense, and/or sell copies
 * of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be
 * included in all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
 * EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
 * MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
 * NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
 * LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
 * OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
 * WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */

const Rigid=((exports,require)=>{
'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

/**
 * Records what objects are colliding with each other
 */
class ObjectCollisionMatrix {
  /**
   * The matrix storage.
   */

  /**
   * @todo Remove useless constructor
   */
  constructor() {
    this.matrix = {};
  }
  /**
   * get
   */


  get(bi, bj) {
    let {
      id: i
    } = bi;
    let {
      id: j
    } = bj;

    if (j > i) {
      const temp = j;
      j = i;
      i = temp;
    }

    return `${i}-${j}` in this.matrix;
  }
  /**
   * set
   */


  set(bi, bj, value) {
    let {
      id: i
    } = bi;
    let {
      id: j
    } = bj;

    if (j > i) {
      const temp = j;
      j = i;
      i = temp;
    }

    if (value) {
      this.matrix[`${i}-${j}`] = true;
    } else {
      delete this.matrix[`${i}-${j}`];
    }
  }
  /**
   * Empty the matrix
   */


  reset() {
    this.matrix = {};
  }
  /**
   * Set max number of objects
   */


  setNumObjects(n) {}

}

/**
 * A 3x3 matrix.
 * Authored by {@link http://github.com/schteppe/ schteppe}
 */
class Mat3 {
  /**
   * A vector of length 9, containing all matrix elements.
   */

  /**
   * @param elements A vector of length 9, containing all matrix elements.
   */
  constructor(elements) {
    if (elements === void 0) {
      elements = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    }

    this.elements = elements;
  }
  /**
   * Sets the matrix to identity
   * @todo Should perhaps be renamed to `setIdentity()` to be more clear.
   * @todo Create another function that immediately creates an identity matrix eg. `eye()`
   */


  identity() {
    const e = this.elements;
    e[0] = 1;
    e[1] = 0;
    e[2] = 0;
    e[3] = 0;
    e[4] = 1;
    e[5] = 0;
    e[6] = 0;
    e[7] = 0;
    e[8] = 1;
  }
  /**
   * Set all elements to zero
   */


  setZero() {
    const e = this.elements;
    e[0] = 0;
    e[1] = 0;
    e[2] = 0;
    e[3] = 0;
    e[4] = 0;
    e[5] = 0;
    e[6] = 0;
    e[7] = 0;
    e[8] = 0;
  }
  /**
   * Sets the matrix diagonal elements from a Vec3
   */


  setTrace(vector) {
    const e = this.elements;
    e[0] = vector.x;
    e[4] = vector.y;
    e[8] = vector.z;
  }
  /**
   * Gets the matrix diagonal elements
   */


  getTrace(target) {
    if (target === void 0) {
      target = new Vec3();
    }

    const e = this.elements;
    target.x = e[0];
    target.y = e[4];
    target.z = e[8];
    return target;
  }
  /**
   * Matrix-Vector multiplication
   * @param v The vector to multiply with
   * @param target Optional, target to save the result in.
   */


  vmult(v, target) {
    if (target === void 0) {
      target = new Vec3();
    }

    const e = this.elements;
    const x = v.x;
    const y = v.y;
    const z = v.z;
    target.x = e[0] * x + e[1] * y + e[2] * z;
    target.y = e[3] * x + e[4] * y + e[5] * z;
    target.z = e[6] * x + e[7] * y + e[8] * z;
    return target;
  }
  /**
   * Matrix-scalar multiplication
   */


  smult(s) {
    for (let i = 0; i < this.elements.length; i++) {
      this.elements[i] *= s;
    }
  }
  /**
   * Matrix multiplication
   * @param matrix Matrix to multiply with from left side.
   */


  mmult(matrix, target) {
    if (target === void 0) {
      target = new Mat3();
    }

    const A = this.elements;
    const B = matrix.elements;
    const T = target.elements;
    const a11 = A[0],
          a12 = A[1],
          a13 = A[2],
          a21 = A[3],
          a22 = A[4],
          a23 = A[5],
          a31 = A[6],
          a32 = A[7],
          a33 = A[8];
    const b11 = B[0],
          b12 = B[1],
          b13 = B[2],
          b21 = B[3],
          b22 = B[4],
          b23 = B[5],
          b31 = B[6],
          b32 = B[7],
          b33 = B[8];
    T[0] = a11 * b11 + a12 * b21 + a13 * b31;
    T[1] = a11 * b12 + a12 * b22 + a13 * b32;
    T[2] = a11 * b13 + a12 * b23 + a13 * b33;
    T[3] = a21 * b11 + a22 * b21 + a23 * b31;
    T[4] = a21 * b12 + a22 * b22 + a23 * b32;
    T[5] = a21 * b13 + a22 * b23 + a23 * b33;
    T[6] = a31 * b11 + a32 * b21 + a33 * b31;
    T[7] = a31 * b12 + a32 * b22 + a33 * b32;
    T[8] = a31 * b13 + a32 * b23 + a33 * b33;
    return target;
  }
  /**
   * Scale each column of the matrix
   */


  scale(vector, target) {
    if (target === void 0) {
      target = new Mat3();
    }

    const e = this.elements;
    const t = target.elements;

    for (let i = 0; i !== 3; i++) {
      t[3 * i + 0] = vector.x * e[3 * i + 0];
      t[3 * i + 1] = vector.y * e[3 * i + 1];
      t[3 * i + 2] = vector.z * e[3 * i + 2];
    }

    return target;
  }
  /**
   * Solve Ax=b
   * @param b The right hand side
   * @param target Optional. Target vector to save in.
   * @return The solution x
   * @todo should reuse arrays
   */


  solve(b, target) {
    if (target === void 0) {
      target = new Vec3();
    }

    // Construct equations
    const nr = 3; // num rows

    const nc = 4; // num cols

    const eqns = [];
    let i;
    let j;

    for (i = 0; i < nr * nc; i++) {
      eqns.push(0);
    }

    for (i = 0; i < 3; i++) {
      for (j = 0; j < 3; j++) {
        eqns[i + nc * j] = this.elements[i + 3 * j];
      }
    }

    eqns[3 + 4 * 0] = b.x;
    eqns[3 + 4 * 1] = b.y;
    eqns[3 + 4 * 2] = b.z; // Compute right upper triangular version of the matrix - Gauss elimination

    let n = 3;
    const k = n;
    let np;
    const kp = 4; // num rows

    let p;

    do {
      i = k - n;

      if (eqns[i + nc * i] === 0) {
        // the pivot is null, swap lines
        for (j = i + 1; j < k; j++) {
          if (eqns[i + nc * j] !== 0) {
            np = kp;

            do {
              // do ligne( i ) = ligne( i ) + ligne( k )
              p = kp - np;
              eqns[p + nc * i] += eqns[p + nc * j];
            } while (--np);

            break;
          }
        }
      }

      if (eqns[i + nc * i] !== 0) {
        for (j = i + 1; j < k; j++) {
          const multiplier = eqns[i + nc * j] / eqns[i + nc * i];
          np = kp;

          do {
            // do ligne( k ) = ligne( k ) - multiplier * ligne( i )
            p = kp - np;
            eqns[p + nc * j] = p <= i ? 0 : eqns[p + nc * j] - eqns[p + nc * i] * multiplier;
          } while (--np);
        }
      }
    } while (--n); // Get the solution


    target.z = eqns[2 * nc + 3] / eqns[2 * nc + 2];
    target.y = (eqns[1 * nc + 3] - eqns[1 * nc + 2] * target.z) / eqns[1 * nc + 1];
    target.x = (eqns[0 * nc + 3] - eqns[0 * nc + 2] * target.z - eqns[0 * nc + 1] * target.y) / eqns[0 * nc + 0];

    if (isNaN(target.x) || isNaN(target.y) || isNaN(target.z) || target.x === Infinity || target.y === Infinity || target.z === Infinity) {
      throw `Could not solve equation! Got x=[${target.toString()}], b=[${b.toString()}], A=[${this.toString()}]`;
    }

    return target;
  }
  /**
   * Get an element in the matrix by index. Index starts at 0, not 1!!!
   * @param value If provided, the matrix element will be set to this value.
   */


  e(row, column, value) {
    if (value === undefined) {
      return this.elements[column + 3 * row];
    } else {
      // Set value
      this.elements[column + 3 * row] = value;
    }
  }
  /**
   * Copy another matrix into this matrix object.
   */


  copy(matrix) {
    for (let i = 0; i < matrix.elements.length; i++) {
      this.elements[i] = matrix.elements[i];
    }

    return this;
  }
  /**
   * Returns a string representation of the matrix.
   */


  toString() {
    let r = '';
    const sep = ',';

    for (let i = 0; i < 9; i++) {
      r += this.elements[i] + sep;
    }

    return r;
  }
  /**
   * reverse the matrix
   * @param target Target matrix to save in.
   * @return The solution x
   */


  reverse(target) {
    if (target === void 0) {
      target = new Mat3();
    }

    // Construct equations
    const nr = 3; // num rows

    const nc = 6; // num cols

    const eqns = reverse_eqns;
    let i;
    let j;

    for (i = 0; i < 3; i++) {
      for (j = 0; j < 3; j++) {
        eqns[i + nc * j] = this.elements[i + 3 * j];
      }
    }

    eqns[3 + 6 * 0] = 1;
    eqns[3 + 6 * 1] = 0;
    eqns[3 + 6 * 2] = 0;
    eqns[4 + 6 * 0] = 0;
    eqns[4 + 6 * 1] = 1;
    eqns[4 + 6 * 2] = 0;
    eqns[5 + 6 * 0] = 0;
    eqns[5 + 6 * 1] = 0;
    eqns[5 + 6 * 2] = 1; // Compute right upper triangular version of the matrix - Gauss elimination

    let n = 3;
    const k = n;
    let np;
    const kp = nc; // num rows

    let p;

    do {
      i = k - n;

      if (eqns[i + nc * i] === 0) {
        // the pivot is null, swap lines
        for (j = i + 1; j < k; j++) {
          if (eqns[i + nc * j] !== 0) {
            np = kp;

            do {
              // do line( i ) = line( i ) + line( k )
              p = kp - np;
              eqns[p + nc * i] += eqns[p + nc * j];
            } while (--np);

            break;
          }
        }
      }

      if (eqns[i + nc * i] !== 0) {
        for (j = i + 1; j < k; j++) {
          const multiplier = eqns[i + nc * j] / eqns[i + nc * i];
          np = kp;

          do {
            // do line( k ) = line( k ) - multiplier * line( i )
            p = kp - np;
            eqns[p + nc * j] = p <= i ? 0 : eqns[p + nc * j] - eqns[p + nc * i] * multiplier;
          } while (--np);
        }
      }
    } while (--n); // eliminate the upper left triangle of the matrix


    i = 2;

    do {
      j = i - 1;

      do {
        const multiplier = eqns[i + nc * j] / eqns[i + nc * i];
        np = nc;

        do {
          p = nc - np;
          eqns[p + nc * j] = eqns[p + nc * j] - eqns[p + nc * i] * multiplier;
        } while (--np);
      } while (j--);
    } while (--i); // operations on the diagonal


    i = 2;

    do {
      const multiplier = 1 / eqns[i + nc * i];
      np = nc;

      do {
        p = nc - np;
        eqns[p + nc * i] = eqns[p + nc * i] * multiplier;
      } while (--np);
    } while (i--);

    i = 2;

    do {
      j = 2;

      do {
        p = eqns[nr + j + nc * i];

        if (isNaN(p) || p === Infinity) {
          throw `Could not reverse! A=[${this.toString()}]`;
        }

        target.e(i, j, p);
      } while (j--);
    } while (i--);

    return target;
  }
  /**
   * Set the matrix from a quaterion
   */


  setRotationFromQuaternion(q) {
    const x = q.x;
    const y = q.y;
    const z = q.z;
    const w = q.w;
    const x2 = x + x;
    const y2 = y + y;
    const z2 = z + z;
    const xx = x * x2;
    const xy = x * y2;
    const xz = x * z2;
    const yy = y * y2;
    const yz = y * z2;
    const zz = z * z2;
    const wx = w * x2;
    const wy = w * y2;
    const wz = w * z2;
    const e = this.elements;
    e[3 * 0 + 0] = 1 - (yy + zz);
    e[3 * 0 + 1] = xy - wz;
    e[3 * 0 + 2] = xz + wy;
    e[3 * 1 + 0] = xy + wz;
    e[3 * 1 + 1] = 1 - (xx + zz);
    e[3 * 1 + 2] = yz - wx;
    e[3 * 2 + 0] = xz - wy;
    e[3 * 2 + 1] = yz + wx;
    e[3 * 2 + 2] = 1 - (xx + yy);
    return this;
  }
  /**
   * Transpose the matrix
   * @param target Optional. Where to store the result.
   * @return The target Mat3, or a new Mat3 if target was omitted.
   */


  transpose(target) {
    if (target === void 0) {
      target = new Mat3();
    }

    const M = this.elements;
    const T = target.elements;
    let tmp; //Set diagonals

    T[0] = M[0];
    T[4] = M[4];
    T[8] = M[8];
    tmp = M[1];
    T[1] = M[3];
    T[3] = tmp;
    tmp = M[2];
    T[2] = M[6];
    T[6] = tmp;
    tmp = M[5];
    T[5] = M[7];
    T[7] = tmp;
    return target;
  }

}
const reverse_eqns = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

/**
 * 3-dimensional vector
 * @example
 *     const v = new Vec3(1, 2, 3)
 *     console.log('x=' + v.x) // x=1
 */

class Vec3 {
  constructor(x, y, z) {
    if (x === void 0) {
      x = 0.0;
    }

    if (y === void 0) {
      y = 0.0;
    }

    if (z === void 0) {
      z = 0.0;
    }

    this.x = x;
    this.y = y;
    this.z = z;
  }
  /**
   * Vector cross product
   * @param target Optional target to save in.
   */


  cross(vector, target) {
    if (target === void 0) {
      target = new Vec3();
    }

    const vx = vector.x;
    const vy = vector.y;
    const vz = vector.z;
    const x = this.x;
    const y = this.y;
    const z = this.z;
    target.x = y * vz - z * vy;
    target.y = z * vx - x * vz;
    target.z = x * vy - y * vx;
    return target;
  }
  /**
   * Set the vectors' 3 elements
   */


  set(x, y, z) {
    this.x = x;
    this.y = y;
    this.z = z;
    return this;
  }
  /**
   * Set all components of the vector to zero.
   */


  setZero() {
    this.x = this.y = this.z = 0;
  }
  /**
   * Vector addition
   */


  vadd(vector, target) {
    if (target) {
      target.x = vector.x + this.x;
      target.y = vector.y + this.y;
      target.z = vector.z + this.z;
    } else {
      return new Vec3(this.x + vector.x, this.y + vector.y, this.z + vector.z);
    }
  }
  /**
   * Vector subtraction
   * @param target Optional target to save in.
   */


  vsub(vector, target) {
    if (target) {
      target.x = this.x - vector.x;
      target.y = this.y - vector.y;
      target.z = this.z - vector.z;
    } else {
      return new Vec3(this.x - vector.x, this.y - vector.y, this.z - vector.z);
    }
  }
  /**
   * Get the cross product matrix a_cross from a vector, such that a x b = a_cross * b = c
   *
   * See {@link https://www8.cs.umu.se/kurser/TDBD24/VT06/lectures/Lecture6.pdf Umeå University Lecture}
   */


  crossmat() {
    return new Mat3([0, -this.z, this.y, this.z, 0, -this.x, -this.y, this.x, 0]);
  }
  /**
   * Normalize the vector. Note that this changes the values in the vector.
    * @return Returns the norm of the vector
   */


  normalize() {
    const x = this.x;
    const y = this.y;
    const z = this.z;
    const n = Math.sqrt(x * x + y * y + z * z);

    if (n > 0.0) {
      const invN = 1 / n;
      this.x *= invN;
      this.y *= invN;
      this.z *= invN;
    } else {
      // Make something up
      this.x = 0;
      this.y = 0;
      this.z = 0;
    }

    return n;
  }
  /**
   * Get the version of this vector that is of length 1.
   * @param target Optional target to save in
   * @return Returns the unit vector
   */


  unit(target) {
    if (target === void 0) {
      target = new Vec3();
    }

    const x = this.x;
    const y = this.y;
    const z = this.z;
    let ninv = Math.sqrt(x * x + y * y + z * z);

    if (ninv > 0.0) {
      ninv = 1.0 / ninv;
      target.x = x * ninv;
      target.y = y * ninv;
      target.z = z * ninv;
    } else {
      target.x = 1;
      target.y = 0;
      target.z = 0;
    }

    return target;
  }
  /**
   * Get the length of the vector
   */


  length() {
    const x = this.x;
    const y = this.y;
    const z = this.z;
    return Math.sqrt(x * x + y * y + z * z);
  }
  /**
   * Get the squared length of the vector.
   */


  lengthSquared() {
    return this.dot(this);
  }
  /**
   * Get distance from this point to another point
   */


  distanceTo(p) {
    const x = this.x;
    const y = this.y;
    const z = this.z;
    const px = p.x;
    const py = p.y;
    const pz = p.z;
    return Math.sqrt((px - x) * (px - x) + (py - y) * (py - y) + (pz - z) * (pz - z));
  }
  /**
   * Get squared distance from this point to another point
   */


  distanceSquared(p) {
    const x = this.x;
    const y = this.y;
    const z = this.z;
    const px = p.x;
    const py = p.y;
    const pz = p.z;
    return (px - x) * (px - x) + (py - y) * (py - y) + (pz - z) * (pz - z);
  }
  /**
   * Multiply all the components of the vector with a scalar.
   * @param target The vector to save the result in.
   */


  scale(scalar, target) {
    if (target === void 0) {
      target = new Vec3();
    }

    const x = this.x;
    const y = this.y;
    const z = this.z;
    target.x = scalar * x;
    target.y = scalar * y;
    target.z = scalar * z;
    return target;
  }
  /**
   * Multiply the vector with an other vector, component-wise.
   * @param target The vector to save the result in.
   */


  vmul(vector, target) {
    if (target === void 0) {
      target = new Vec3();
    }

    target.x = vector.x * this.x;
    target.y = vector.y * this.y;
    target.z = vector.z * this.z;
    return target;
  }
  /**
   * Scale a vector and add it to this vector. Save the result in "target". (target = this + vector * scalar)
   * @param target The vector to save the result in.
   */


  addScaledVector(scalar, vector, target) {
    if (target === void 0) {
      target = new Vec3();
    }

    target.x = this.x + scalar * vector.x;
    target.y = this.y + scalar * vector.y;
    target.z = this.z + scalar * vector.z;
    return target;
  }
  /**
   * Calculate dot product
   * @param vector
   */


  dot(vector) {
    return this.x * vector.x + this.y * vector.y + this.z * vector.z;
  }

  isZero() {
    return this.x === 0 && this.y === 0 && this.z === 0;
  }
  /**
   * Make the vector point in the opposite direction.
   * @param target Optional target to save in
   */


  negate(target) {
    if (target === void 0) {
      target = new Vec3();
    }

    target.x = -this.x;
    target.y = -this.y;
    target.z = -this.z;
    return target;
  }
  /**
   * Compute two artificial tangents to the vector
   * @param t1 Vector object to save the first tangent in
   * @param t2 Vector object to save the second tangent in
   */


  tangents(t1, t2) {
    const norm = this.length();

    if (norm > 0.0) {
      const n = Vec3_tangents_n;
      const inorm = 1 / norm;
      n.set(this.x * inorm, this.y * inorm, this.z * inorm);
      const randVec = Vec3_tangents_randVec;

      if (Math.abs(n.x) < 0.9) {
        randVec.set(1, 0, 0);
        n.cross(randVec, t1);
      } else {
        randVec.set(0, 1, 0);
        n.cross(randVec, t1);
      }

      n.cross(t1, t2);
    } else {
      // The normal length is zero, make something up
      t1.set(1, 0, 0);
      t2.set(0, 1, 0);
    }
  }
  /**
   * Converts to a more readable format
   */


  toString() {
    return `${this.x},${this.y},${this.z}`;
  }
  /**
   * Converts to an array
   */


  toArray() {
    return [this.x, this.y, this.z];
  }
  /**
   * Copies value of source to this vector.
   */


  copy(vector) {
    this.x = vector.x;
    this.y = vector.y;
    this.z = vector.z;
    return this;
  }
  /**
   * Do a linear interpolation between two vectors
   * @param t A number between 0 and 1. 0 will make this function return u, and 1 will make it return v. Numbers in between will generate a vector in between them.
   */


  lerp(vector, t, target) {
    const x = this.x;
    const y = this.y;
    const z = this.z;
    target.x = x + (vector.x - x) * t;
    target.y = y + (vector.y - y) * t;
    target.z = z + (vector.z - z) * t;
  }
  /**
   * Check if a vector equals is almost equal to another one.
   */


  almostEquals(vector, precision) {
    if (precision === void 0) {
      precision = 1e-6;
    }

    if (Math.abs(this.x - vector.x) > precision || Math.abs(this.y - vector.y) > precision || Math.abs(this.z - vector.z) > precision) {
      return false;
    }

    return true;
  }
  /**
   * Check if a vector is almost zero
   */


  almostZero(precision) {
    if (precision === void 0) {
      precision = 1e-6;
    }

    if (Math.abs(this.x) > precision || Math.abs(this.y) > precision || Math.abs(this.z) > precision) {
      return false;
    }

    return true;
  }
  /**
   * Check if the vector is anti-parallel to another vector.
   * @param precision Set to zero for exact comparisons
   */


  isAntiparallelTo(vector, precision) {
    this.negate(antip_neg);
    return antip_neg.almostEquals(vector, precision);
  }
  /**
   * Clone the vector
   */


  clone() {
    return new Vec3(this.x, this.y, this.z);
  }

}
Vec3.ZERO = new Vec3(0, 0, 0);
Vec3.UNIT_X = new Vec3(1, 0, 0);
Vec3.UNIT_Y = new Vec3(0, 1, 0);
Vec3.UNIT_Z = new Vec3(0, 0, 1);
const Vec3_tangents_n = new Vec3();
const Vec3_tangents_randVec = new Vec3();
const antip_neg = new Vec3();

/**
 * Axis aligned bounding box class.
 */
class AABB {
  /**
   * The lower bound of the bounding box
   */

  /**
   * The upper bound of the bounding box
   */
  constructor(options) {
    if (options === void 0) {
      options = {};
    }

    this.lowerBound = new Vec3();
    this.upperBound = new Vec3();

    if (options.lowerBound) {
      this.lowerBound.copy(options.lowerBound);
    }

    if (options.upperBound) {
      this.upperBound.copy(options.upperBound);
    }
  }
  /**
   * Set the AABB bounds from a set of points.
   * @param points An array of Vec3's.
   * @return The self object
   */


  setFromPoints(points, position, quaternion, skinSize) {
    const l = this.lowerBound;
    const u = this.upperBound;
    const q = quaternion; // Set to the first point

    l.copy(points[0]);

    if (q) {
      q.vmult(l, l);
    }

    u.copy(l);

    for (let i = 1; i < points.length; i++) {
      let p = points[i];

      if (q) {
        q.vmult(p, tmp$1);
        p = tmp$1;
      }

      if (p.x > u.x) {
        u.x = p.x;
      }

      if (p.x < l.x) {
        l.x = p.x;
      }

      if (p.y > u.y) {
        u.y = p.y;
      }

      if (p.y < l.y) {
        l.y = p.y;
      }

      if (p.z > u.z) {
        u.z = p.z;
      }

      if (p.z < l.z) {
        l.z = p.z;
      }
    } // Add offset


    if (position) {
      position.vadd(l, l);
      position.vadd(u, u);
    }

    if (skinSize) {
      l.x -= skinSize;
      l.y -= skinSize;
      l.z -= skinSize;
      u.x += skinSize;
      u.y += skinSize;
      u.z += skinSize;
    }

    return this;
  }
  /**
   * Copy bounds from an AABB to this AABB
   * @param aabb Source to copy from
   * @return The this object, for chainability
   */


  copy(aabb) {
    this.lowerBound.copy(aabb.lowerBound);
    this.upperBound.copy(aabb.upperBound);
    return this;
  }
  /**
   * Clone an AABB
   */


  clone() {
    return new AABB().copy(this);
  }
  /**
   * Extend this AABB so that it covers the given AABB too.
   */


  extend(aabb) {
    this.lowerBound.x = Math.min(this.lowerBound.x, aabb.lowerBound.x);
    this.upperBound.x = Math.max(this.upperBound.x, aabb.upperBound.x);
    this.lowerBound.y = Math.min(this.lowerBound.y, aabb.lowerBound.y);
    this.upperBound.y = Math.max(this.upperBound.y, aabb.upperBound.y);
    this.lowerBound.z = Math.min(this.lowerBound.z, aabb.lowerBound.z);
    this.upperBound.z = Math.max(this.upperBound.z, aabb.upperBound.z);
  }
  /**
   * Returns true if the given AABB overlaps this AABB.
   */


  overlaps(aabb) {
    const l1 = this.lowerBound;
    const u1 = this.upperBound;
    const l2 = aabb.lowerBound;
    const u2 = aabb.upperBound; //      l2        u2
    //      |---------|
    // |--------|
    // l1       u1

    const overlapsX = l2.x <= u1.x && u1.x <= u2.x || l1.x <= u2.x && u2.x <= u1.x;
    const overlapsY = l2.y <= u1.y && u1.y <= u2.y || l1.y <= u2.y && u2.y <= u1.y;
    const overlapsZ = l2.z <= u1.z && u1.z <= u2.z || l1.z <= u2.z && u2.z <= u1.z;
    return overlapsX && overlapsY && overlapsZ;
  } // Mostly for debugging


  volume() {
    const l = this.lowerBound;
    const u = this.upperBound;
    return (u.x - l.x) * (u.y - l.y) * (u.z - l.z);
  }
  /**
   * Returns true if the given AABB is fully contained in this AABB.
   */


  contains(aabb) {
    const l1 = this.lowerBound;
    const u1 = this.upperBound;
    const l2 = aabb.lowerBound;
    const u2 = aabb.upperBound; //      l2        u2
    //      |---------|
    // |---------------|
    // l1              u1

    return l1.x <= l2.x && u1.x >= u2.x && l1.y <= l2.y && u1.y >= u2.y && l1.z <= l2.z && u1.z >= u2.z;
  }

  getCorners(a, b, c, d, e, f, g, h) {
    const l = this.lowerBound;
    const u = this.upperBound;
    a.copy(l);
    b.set(u.x, l.y, l.z);
    c.set(u.x, u.y, l.z);
    d.set(l.x, u.y, u.z);
    e.set(u.x, l.y, u.z);
    f.set(l.x, u.y, l.z);
    g.set(l.x, l.y, u.z);
    h.copy(u);
  }
  /**
   * Get the representation of an AABB in another frame.
   * @return The "target" AABB object.
   */


  toLocalFrame(frame, target) {
    const corners = transformIntoFrame_corners;
    const a = corners[0];
    const b = corners[1];
    const c = corners[2];
    const d = corners[3];
    const e = corners[4];
    const f = corners[5];
    const g = corners[6];
    const h = corners[7]; // Get corners in current frame

    this.getCorners(a, b, c, d, e, f, g, h); // Transform them to new local frame

    for (let i = 0; i !== 8; i++) {
      const corner = corners[i];
      frame.pointToLocal(corner, corner);
    }

    return target.setFromPoints(corners);
  }
  /**
   * Get the representation of an AABB in the global frame.
   * @return The "target" AABB object.
   */


  toWorldFrame(frame, target) {
    const corners = transformIntoFrame_corners;
    const a = corners[0];
    const b = corners[1];
    const c = corners[2];
    const d = corners[3];
    const e = corners[4];
    const f = corners[5];
    const g = corners[6];
    const h = corners[7]; // Get corners in current frame

    this.getCorners(a, b, c, d, e, f, g, h); // Transform them to new local frame

    for (let i = 0; i !== 8; i++) {
      const corner = corners[i];
      frame.pointToWorld(corner, corner);
    }

    return target.setFromPoints(corners);
  }
  /**
   * Check if the AABB is hit by a ray.
   */


  overlapsRay(ray) {
    const {
      direction,
      from
    } = ray; // const t = 0
    // ray.direction is unit direction vector of ray

    const dirFracX = 1 / direction.x;
    const dirFracY = 1 / direction.y;
    const dirFracZ = 1 / direction.z; // this.lowerBound is the corner of AABB with minimal coordinates - left bottom, rt is maximal corner

    const t1 = (this.lowerBound.x - from.x) * dirFracX;
    const t2 = (this.upperBound.x - from.x) * dirFracX;
    const t3 = (this.lowerBound.y - from.y) * dirFracY;
    const t4 = (this.upperBound.y - from.y) * dirFracY;
    const t5 = (this.lowerBound.z - from.z) * dirFracZ;
    const t6 = (this.upperBound.z - from.z) * dirFracZ; // const tmin = Math.max(Math.max(Math.min(t1, t2), Math.min(t3, t4)));
    // const tmax = Math.min(Math.min(Math.max(t1, t2), Math.max(t3, t4)));

    const tmin = Math.max(Math.max(Math.min(t1, t2), Math.min(t3, t4)), Math.min(t5, t6));
    const tmax = Math.min(Math.min(Math.max(t1, t2), Math.max(t3, t4)), Math.max(t5, t6)); // if tmax < 0, ray (line) is intersecting AABB, but whole AABB is behing us

    if (tmax < 0) {
      //t = tmax;
      return false;
    } // if tmin > tmax, ray doesn't intersect AABB


    if (tmin > tmax) {
      //t = tmax;
      return false;
    }

    return true;
  }

}
const tmp$1 = new Vec3();
const transformIntoFrame_corners = [new Vec3(), new Vec3(), new Vec3(), new Vec3(), new Vec3(), new Vec3(), new Vec3(), new Vec3()];

/**
 * Collision "matrix".
 * It's actually a triangular-shaped array of whether two bodies are touching this step, for reference next step
 */
class ArrayCollisionMatrix {
  /**
   * The matrix storage.
   */
  constructor() {
    this.matrix = [];
  }
  /**
   * Get an element
   */


  get(bi, bj) {
    let {
      index: i
    } = bi;
    let {
      index: j
    } = bj;

    if (j > i) {
      const temp = j;
      j = i;
      i = temp;
    }

    return this.matrix[(i * (i + 1) >> 1) + j - 1];
  }
  /**
   * Set an element
   */


  set(bi, bj, value) {
    let {
      index: i
    } = bi;
    let {
      index: j
    } = bj;

    if (j > i) {
      const temp = j;
      j = i;
      i = temp;
    }

    this.matrix[(i * (i + 1) >> 1) + j - 1] = value ? 1 : 0;
  }
  /**
   * Sets all elements to zero
   */


  reset() {
    for (let i = 0, l = this.matrix.length; i !== l; i++) {
      this.matrix[i] = 0;
    }
  }
  /**
   * Sets the max number of objects
   */


  setNumObjects(n) {
    this.matrix.length = n * (n - 1) >> 1;
  }

}

/**
 * Base class for objects that dispatches events.
 */
class EventTarget {
  /**
   * Add an event listener
   * @return The self object, for chainability.
   */
  addEventListener(type, listener) {
    if (this._listeners === undefined) {
      this._listeners = {};
    }

    const listeners = this._listeners;

    if (listeners[type] === undefined) {
      listeners[type] = [];
    }

    if (!listeners[type].includes(listener)) {
      listeners[type].push(listener);
    }

    return this;
  }
  /**
   * Check if an event listener is added
   */


  hasEventListener(type, listener) {
    if (this._listeners === undefined) {
      return false;
    }

    const listeners = this._listeners;

    if (listeners[type] !== undefined && listeners[type].includes(listener)) {
      return true;
    }

    return false;
  }
  /**
   * Check if any event listener of the given type is added
   */


  hasAnyEventListener(type) {
    if (this._listeners === undefined) {
      return false;
    }

    const listeners = this._listeners;
    return listeners[type] !== undefined;
  }
  /**
   * Remove an event listener
   * @return The self object, for chainability.
   */


  removeEventListener(type, listener) {
    if (this._listeners === undefined) {
      return this;
    }

    const listeners = this._listeners;

    if (listeners[type] === undefined) {
      return this;
    }

    const index = listeners[type].indexOf(listener);

    if (index !== -1) {
      listeners[type].splice(index, 1);
    }

    return this;
  }
  /**
   * Emit an event.
   * @return The self object, for chainability.
   */


  dispatchEvent(event) {
    if (this._listeners === undefined) {
      return this;
    }

    const listeners = this._listeners;
    const listenerArray = listeners[event.type];

    if (listenerArray !== undefined) {
      event.target = this;

      for (let i = 0, l = listenerArray.length; i < l; i++) {
        listenerArray[i].call(this, event);
      }
    }

    return this;
  }

}

/**
 * A Quaternion describes a rotation in 3D space. The Quaternion is mathematically defined as Q = x*i + y*j + z*k + w, where (i,j,k) are imaginary basis vectors. (x,y,z) can be seen as a vector related to the axis of rotation, while the real multiplier, w, is related to the amount of rotation.
 * @param x Multiplier of the imaginary basis vector i.
 * @param y Multiplier of the imaginary basis vector j.
 * @param z Multiplier of the imaginary basis vector k.
 * @param w Multiplier of the real part.
 * @see http://en.wikipedia.org/wiki/Quaternion
 */

class Quaternion {
  constructor(x, y, z, w) {
    if (x === void 0) {
      x = 0;
    }

    if (y === void 0) {
      y = 0;
    }

    if (z === void 0) {
      z = 0;
    }

    if (w === void 0) {
      w = 1;
    }

    this.x = x;
    this.y = y;
    this.z = z;
    this.w = w;
  }
  /**
   * Set the value of the quaternion.
   */


  set(x, y, z, w) {
    this.x = x;
    this.y = y;
    this.z = z;
    this.w = w;
    return this;
  }
  /**
   * Convert to a readable format
   * @return "x,y,z,w"
   */


  toString() {
    return `${this.x},${this.y},${this.z},${this.w}`;
  }
  /**
   * Convert to an Array
   * @return [x, y, z, w]
   */


  toArray() {
    return [this.x, this.y, this.z, this.w];
  }
  /**
   * Set the quaternion components given an axis and an angle in radians.
   */


  setFromAxisAngle(vector, angle) {
    const s = Math.sin(angle * 0.5);
    this.x = vector.x * s;
    this.y = vector.y * s;
    this.z = vector.z * s;
    this.w = Math.cos(angle * 0.5);
    return this;
  }
  /**
   * Converts the quaternion to [ axis, angle ] representation.
   * @param targetAxis A vector object to reuse for storing the axis.
   * @return An array, first element is the axis and the second is the angle in radians.
   */


  toAxisAngle(targetAxis) {
    if (targetAxis === void 0) {
      targetAxis = new Vec3();
    }

    this.normalize(); // if w>1 acos and sqrt will produce errors, this cant happen if quaternion is normalised

    const angle = 2 * Math.acos(this.w);
    const s = Math.sqrt(1 - this.w * this.w); // assuming quaternion normalised then w is less than 1, so term always positive.

    if (s < 0.001) {
      // test to avoid divide by zero, s is always positive due to sqrt
      // if s close to zero then direction of axis not important
      targetAxis.x = this.x; // if it is important that axis is normalised then replace with x=1; y=z=0;

      targetAxis.y = this.y;
      targetAxis.z = this.z;
    } else {
      targetAxis.x = this.x / s; // normalise axis

      targetAxis.y = this.y / s;
      targetAxis.z = this.z / s;
    }

    return [targetAxis, angle];
  }
  /**
   * Set the quaternion value given two vectors. The resulting rotation will be the needed rotation to rotate u to v.
   */


  setFromVectors(u, v) {
    if (u.isAntiparallelTo(v)) {
      const t1 = sfv_t1;
      const t2 = sfv_t2;
      u.tangents(t1, t2);
      this.setFromAxisAngle(t1, Math.PI);
    } else {
      const a = u.cross(v);
      this.x = a.x;
      this.y = a.y;
      this.z = a.z;
      this.w = Math.sqrt(u.length() ** 2 * v.length() ** 2) + u.dot(v);
      this.normalize();
    }

    return this;
  }
  /**
   * Multiply the quaternion with an other quaternion.
   */


  mult(quat, target) {
    if (target === void 0) {
      target = new Quaternion();
    }

    const ax = this.x;
    const ay = this.y;
    const az = this.z;
    const aw = this.w;
    const bx = quat.x;
    const by = quat.y;
    const bz = quat.z;
    const bw = quat.w;
    target.x = ax * bw + aw * bx + ay * bz - az * by;
    target.y = ay * bw + aw * by + az * bx - ax * bz;
    target.z = az * bw + aw * bz + ax * by - ay * bx;
    target.w = aw * bw - ax * bx - ay * by - az * bz;
    return target;
  }
  /**
   * Get the inverse quaternion rotation.
   */


  inverse(target) {
    if (target === void 0) {
      target = new Quaternion();
    }

    const x = this.x;
    const y = this.y;
    const z = this.z;
    const w = this.w;
    this.conjugate(target);
    const inorm2 = 1 / (x * x + y * y + z * z + w * w);
    target.x *= inorm2;
    target.y *= inorm2;
    target.z *= inorm2;
    target.w *= inorm2;
    return target;
  }
  /**
   * Get the quaternion conjugate
   */


  conjugate(target) {
    if (target === void 0) {
      target = new Quaternion();
    }

    target.x = -this.x;
    target.y = -this.y;
    target.z = -this.z;
    target.w = this.w;
    return target;
  }
  /**
   * Normalize the quaternion. Note that this changes the values of the quaternion.
   */


  normalize() {
    let l = Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w);

    if (l === 0) {
      this.x = 0;
      this.y = 0;
      this.z = 0;
      this.w = 0;
    } else {
      l = 1 / l;
      this.x *= l;
      this.y *= l;
      this.z *= l;
      this.w *= l;
    }

    return this;
  }
  /**
   * Approximation of quaternion normalization. Works best when quat is already almost-normalized.
   * @author unphased, https://github.com/unphased
   */


  normalizeFast() {
    const f = (3.0 - (this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w)) / 2.0;

    if (f === 0) {
      this.x = 0;
      this.y = 0;
      this.z = 0;
      this.w = 0;
    } else {
      this.x *= f;
      this.y *= f;
      this.z *= f;
      this.w *= f;
    }

    return this;
  }
  /**
   * Multiply the quaternion by a vector
   */


  vmult(v, target) {
    if (target === void 0) {
      target = new Vec3();
    }

    const x = v.x;
    const y = v.y;
    const z = v.z;
    const qx = this.x;
    const qy = this.y;
    const qz = this.z;
    const qw = this.w; // q*v

    const ix = qw * x + qy * z - qz * y;
    const iy = qw * y + qz * x - qx * z;
    const iz = qw * z + qx * y - qy * x;
    const iw = -qx * x - qy * y - qz * z;
    target.x = ix * qw + iw * -qx + iy * -qz - iz * -qy;
    target.y = iy * qw + iw * -qy + iz * -qx - ix * -qz;
    target.z = iz * qw + iw * -qz + ix * -qy - iy * -qx;
    return target;
  }
  /**
   * Copies value of source to this quaternion.
   * @return this
   */


  copy(quat) {
    this.x = quat.x;
    this.y = quat.y;
    this.z = quat.z;
    this.w = quat.w;
    return this;
  }
  /**
   * Convert the quaternion to euler angle representation. Order: YZX, as this page describes: https://www.euclideanspace.com/maths/standards/index.htm
   * @param order Three-character string, defaults to "YZX"
   */


  toEuler(target, order) {
    if (order === void 0) {
      order = 'YZX';
    }

    let heading;
    let attitude;
    let bank;
    const x = this.x;
    const y = this.y;
    const z = this.z;
    const w = this.w;

    switch (order) {
      case 'YZX':
        const test = x * y + z * w;

        if (test > 0.499) {
          // singularity at north pole
          heading = 2 * Math.atan2(x, w);
          attitude = Math.PI / 2;
          bank = 0;
        }

        if (test < -0.499) {
          // singularity at south pole
          heading = -2 * Math.atan2(x, w);
          attitude = -Math.PI / 2;
          bank = 0;
        }

        if (heading === undefined) {
          const sqx = x * x;
          const sqy = y * y;
          const sqz = z * z;
          heading = Math.atan2(2 * y * w - 2 * x * z, 1 - 2 * sqy - 2 * sqz); // Heading

          attitude = Math.asin(2 * test); // attitude

          bank = Math.atan2(2 * x * w - 2 * y * z, 1 - 2 * sqx - 2 * sqz); // bank
        }

        break;

      default:
        throw new Error(`Euler order ${order} not supported yet.`);
    }

    target.y = heading;
    target.z = attitude;
    target.x = bank;
  }
  /**
   * Set the quaternion components given Euler angle representation.
   *
   * @param order The order to apply angles: 'XYZ' or 'YXZ' or any other combination.
   *
   * See {@link https://www.mathworks.com/matlabcentral/fileexchange/20696-function-to-convert-between-dcm-euler-angles-quaternions-and-euler-vectors MathWorks} reference
   */


  setFromEuler(x, y, z, order) {
    if (order === void 0) {
      order = 'XYZ';
    }

    const c1 = Math.cos(x / 2);
    const c2 = Math.cos(y / 2);
    const c3 = Math.cos(z / 2);
    const s1 = Math.sin(x / 2);
    const s2 = Math.sin(y / 2);
    const s3 = Math.sin(z / 2);

    if (order === 'XYZ') {
      this.x = s1 * c2 * c3 + c1 * s2 * s3;
      this.y = c1 * s2 * c3 - s1 * c2 * s3;
      this.z = c1 * c2 * s3 + s1 * s2 * c3;
      this.w = c1 * c2 * c3 - s1 * s2 * s3;
    } else if (order === 'YXZ') {
      this.x = s1 * c2 * c3 + c1 * s2 * s3;
      this.y = c1 * s2 * c3 - s1 * c2 * s3;
      this.z = c1 * c2 * s3 - s1 * s2 * c3;
      this.w = c1 * c2 * c3 + s1 * s2 * s3;
    } else if (order === 'ZXY') {
      this.x = s1 * c2 * c3 - c1 * s2 * s3;
      this.y = c1 * s2 * c3 + s1 * c2 * s3;
      this.z = c1 * c2 * s3 + s1 * s2 * c3;
      this.w = c1 * c2 * c3 - s1 * s2 * s3;
    } else if (order === 'ZYX') {
      this.x = s1 * c2 * c3 - c1 * s2 * s3;
      this.y = c1 * s2 * c3 + s1 * c2 * s3;
      this.z = c1 * c2 * s3 - s1 * s2 * c3;
      this.w = c1 * c2 * c3 + s1 * s2 * s3;
    } else if (order === 'YZX') {
      this.x = s1 * c2 * c3 + c1 * s2 * s3;
      this.y = c1 * s2 * c3 + s1 * c2 * s3;
      this.z = c1 * c2 * s3 - s1 * s2 * c3;
      this.w = c1 * c2 * c3 - s1 * s2 * s3;
    } else if (order === 'XZY') {
      this.x = s1 * c2 * c3 - c1 * s2 * s3;
      this.y = c1 * s2 * c3 - s1 * c2 * s3;
      this.z = c1 * c2 * s3 + s1 * s2 * c3;
      this.w = c1 * c2 * c3 + s1 * s2 * s3;
    }

    return this;
  }

  clone() {
    return new Quaternion(this.x, this.y, this.z, this.w);
  }
  /**
   * Performs a spherical linear interpolation between two quat
   *
   * @param toQuat second operand
   * @param t interpolation amount between the self quaternion and toQuat
   * @param target A quaternion to store the result in. If not provided, a new one will be created.
   * @returns {Quaternion} The "target" object
   */


  slerp(toQuat, t, target) {
    if (target === void 0) {
      target = new Quaternion();
    }

    const ax = this.x;
    const ay = this.y;
    const az = this.z;
    const aw = this.w;
    let bx = toQuat.x;
    let by = toQuat.y;
    let bz = toQuat.z;
    let bw = toQuat.w;
    let omega;
    let cosom;
    let sinom;
    let scale0;
    let scale1; // calc cosine

    cosom = ax * bx + ay * by + az * bz + aw * bw; // adjust signs (if necessary)

    if (cosom < 0.0) {
      cosom = -cosom;
      bx = -bx;
      by = -by;
      bz = -bz;
      bw = -bw;
    } // calculate coefficients


    if (1.0 - cosom > 0.000001) {
      // standard case (slerp)
      omega = Math.acos(cosom);
      sinom = Math.sin(omega);
      scale0 = Math.sin((1.0 - t) * omega) / sinom;
      scale1 = Math.sin(t * omega) / sinom;
    } else {
      // "from" and "to" quaternions are very close
      //  ... so we can do a linear interpolation
      scale0 = 1.0 - t;
      scale1 = t;
    } // calculate final values


    target.x = scale0 * ax + scale1 * bx;
    target.y = scale0 * ay + scale1 * by;
    target.z = scale0 * az + scale1 * bz;
    target.w = scale0 * aw + scale1 * bw;
    return target;
  }
  /**
   * Rotate an absolute orientation quaternion given an angular velocity and a time step.
   */


  integrate(angularVelocity, dt, angularFactor, target) {
    if (target === void 0) {
      target = new Quaternion();
    }

    const ax = angularVelocity.x * angularFactor.x,
          ay = angularVelocity.y * angularFactor.y,
          az = angularVelocity.z * angularFactor.z,
          bx = this.x,
          by = this.y,
          bz = this.z,
          bw = this.w;
    const half_dt = dt * 0.5;
    target.x += half_dt * (ax * bw + ay * bz - az * by);
    target.y += half_dt * (ay * bw + az * bx - ax * bz);
    target.z += half_dt * (az * bw + ax * by - ay * bx);
    target.w += half_dt * (-ax * bx - ay * by - az * bz);
    return target;
  }

}
const sfv_t1 = new Vec3();
const sfv_t2 = new Vec3();

/**
 * The available shape types.
 */
const SHAPE_TYPES = {
  /** SPHERE */
  SPHERE: 1,

  /** PLANE */
  PLANE: 2,

  /** BOX */
  BOX: 4,

  /** COMPOUND */
  COMPOUND: 8,

  /** CONVEXPOLYHEDRON */
  CONVEXPOLYHEDRON: 16,

  /** HEIGHTFIELD */
  HEIGHTFIELD: 32,

  /** PARTICLE */
  PARTICLE: 64,

  /** CYLINDER */
  CYLINDER: 128,

  /** TRIMESH */
  TRIMESH: 256
};
/**
 * ShapeType
 */

/**
 * Base class for shapes
 */
class Shape {
  /**
   * Identifier of the Shape.
   */

  /**
   * The type of this shape. Must be set to an int > 0 by subclasses.
   */

  /**
   * The local bounding sphere radius of this shape.
   */

  /**
   * Whether to produce contact forces when in contact with other bodies. Note that contacts will be generated, but they will be disabled.
   * @default true
   */

  /**
   * @default 1
   */

  /**
   * @default -1
   */

  /**
   * Optional material of the shape that regulates contact properties.
   */

  /**
   * The body to which the shape is added to.
   */

  /**
   * All the Shape types.
   */
  constructor(options) {
    if (options === void 0) {
      options = {};
    }

    this.id = Shape.idCounter++;
    this.type = options.type || 0;
    this.boundingSphereRadius = 0;
    this.collisionResponse = options.collisionResponse ? options.collisionResponse : true;
    this.collisionFilterGroup = options.collisionFilterGroup !== undefined ? options.collisionFilterGroup : 1;
    this.collisionFilterMask = options.collisionFilterMask !== undefined ? options.collisionFilterMask : -1;
    this.material = options.material ? options.material : null;
    this.body = null;
  }
  /**
   * Computes the bounding sphere radius.
   * The result is stored in the property `.boundingSphereRadius`
   */


  updateBoundingSphereRadius() {
    throw `computeBoundingSphereRadius() not implemented for shape type ${this.type}`;
  }
  /**
   * Get the volume of this shape
   */


  volume() {
    throw `volume() not implemented for shape type ${this.type}`;
  }
  /**
   * Calculates the inertia in the local frame for this shape.
   * @see http://en.wikipedia.org/wiki/List_of_moments_of_inertia
   */


  calculateLocalInertia(mass, target) {
    throw `calculateLocalInertia() not implemented for shape type ${this.type}`;
  }
  /**
   * @todo use abstract for these kind of methods
   */


  calculateWorldAABB(pos, quat, min, max) {
    throw `calculateWorldAABB() not implemented for shape type ${this.type}`;
  }

}
Shape.idCounter = 0;
Shape.types = SHAPE_TYPES;

/**
 * Transformation utilities.
 */
class Transform {
  /**
   * position
   */

  /**
   * quaternion
   */
  constructor(options) {
    if (options === void 0) {
      options = {};
    }

    this.position = new Vec3();
    this.quaternion = new Quaternion();

    if (options.position) {
      this.position.copy(options.position);
    }

    if (options.quaternion) {
      this.quaternion.copy(options.quaternion);
    }
  }
  /**
   * Get a global point in local transform coordinates.
   */


  pointToLocal(worldPoint, result) {
    return Transform.pointToLocalFrame(this.position, this.quaternion, worldPoint, result);
  }
  /**
   * Get a local point in global transform coordinates.
   */


  pointToWorld(localPoint, result) {
    return Transform.pointToWorldFrame(this.position, this.quaternion, localPoint, result);
  }
  /**
   * vectorToWorldFrame
   */


  vectorToWorldFrame(localVector, result) {
    if (result === void 0) {
      result = new Vec3();
    }

    this.quaternion.vmult(localVector, result);
    return result;
  }
  /**
   * pointToLocalFrame
   */


  static pointToLocalFrame(position, quaternion, worldPoint, result) {
    if (result === void 0) {
      result = new Vec3();
    }

    worldPoint.vsub(position, result);
    quaternion.conjugate(tmpQuat$1);
    tmpQuat$1.vmult(result, result);
    return result;
  }
  /**
   * pointToWorldFrame
   */


  static pointToWorldFrame(position, quaternion, localPoint, result) {
    if (result === void 0) {
      result = new Vec3();
    }

    quaternion.vmult(localPoint, result);
    result.vadd(position, result);
    return result;
  }
  /**
   * vectorToWorldFrame
   */


  static vectorToWorldFrame(quaternion, localVector, result) {
    if (result === void 0) {
      result = new Vec3();
    }

    quaternion.vmult(localVector, result);
    return result;
  }
  /**
   * vectorToLocalFrame
   */


  static vectorToLocalFrame(position, quaternion, worldVector, result) {
    if (result === void 0) {
      result = new Vec3();
    }

    quaternion.w *= -1;
    quaternion.vmult(worldVector, result);
    quaternion.w *= -1;
    return result;
  }

}
const tmpQuat$1 = new Quaternion();

/**
 * A set of polygons describing a convex shape.
 *
 * The shape MUST be convex for the code to work properly. No polygons may be coplanar (contained
 * in the same 3D plane), instead these should be merged into one polygon.
 *
 * @author qiao / https://github.com/qiao (original author, see https://github.com/qiao/three.js/commit/85026f0c769e4000148a67d45a9e9b9c5108836f)
 * @author schteppe / https://github.com/schteppe
 * @see https://www.altdevblogaday.com/2011/05/13/contact-generation-between-3d-convex-meshes/
 *
 * @todo Move the clipping functions to ContactGenerator?
 * @todo Automatically merge coplanar polygons in constructor.
 * @example
 *     const convexShape = new CANNON.ConvexPolyhedron({ vertices, faces })
 *     const convexBody = new CANNON.Body({ mass: 1, shape: convexShape })
 *     world.addBody(convexBody)
 */
class ConvexPolyhedron extends Shape {
  /** vertices */

  /**
   * Array of integer arrays, indicating which vertices each face consists of
   */

  /** faceNormals */

  /** worldVertices */

  /** worldVerticesNeedsUpdate */

  /** worldFaceNormals */

  /** worldFaceNormalsNeedsUpdate */

  /**
   * If given, these locally defined, normalized axes are the only ones being checked when doing separating axis check.
   */

  /** uniqueEdges */

  /**
   * @param vertices An array of Vec3's
   * @param faces Array of integer arrays, describing which vertices that is included in each face.
   */
  constructor(props) {
    if (props === void 0) {
      props = {};
    }

    const {
      vertices = [],
      faces = [],
      normals = [],
      axes,
      boundingSphereRadius
    } = props;
    super({
      type: Shape.types.CONVEXPOLYHEDRON
    });
    this.vertices = vertices;
    this.faces = faces;
    this.faceNormals = normals;

    if (this.faceNormals.length === 0) {
      this.computeNormals();
    }

    if (!boundingSphereRadius) {
      this.updateBoundingSphereRadius();
    } else {
      this.boundingSphereRadius = boundingSphereRadius;
    }

    this.worldVertices = []; // World transformed version of .vertices

    this.worldVerticesNeedsUpdate = true;
    this.worldFaceNormals = []; // World transformed version of .faceNormals

    this.worldFaceNormalsNeedsUpdate = true;
    this.uniqueAxes = axes ? axes.slice() : null;
    this.uniqueEdges = [];
    this.computeEdges();
  }
  /**
   * Computes uniqueEdges
   */


  computeEdges() {
    const faces = this.faces;
    const vertices = this.vertices;
    const edges = this.uniqueEdges;
    edges.length = 0;
    const edge = new Vec3();

    for (let i = 0; i !== faces.length; i++) {
      const face = faces[i];
      const numVertices = face.length;

      for (let j = 0; j !== numVertices; j++) {
        const k = (j + 1) % numVertices;
        vertices[face[j]].vsub(vertices[face[k]], edge);
        edge.normalize();
        let found = false;

        for (let p = 0; p !== edges.length; p++) {
          if (edges[p].almostEquals(edge) || edges[p].almostEquals(edge)) {
            found = true;
            break;
          }
        }

        if (!found) {
          edges.push(edge.clone());
        }
      }
    }
  }
  /**
   * Compute the normals of the faces.
   * Will reuse existing Vec3 objects in the `faceNormals` array if they exist.
   */


  computeNormals() {
    this.faceNormals.length = this.faces.length; // Generate normals

    for (let i = 0; i < this.faces.length; i++) {
      // Check so all vertices exists for this face
      for (let j = 0; j < this.faces[i].length; j++) {
        if (!this.vertices[this.faces[i][j]]) {
          throw new Error(`Vertex ${this.faces[i][j]} not found!`);
        }
      }

      const n = this.faceNormals[i] || new Vec3();
      this.getFaceNormal(i, n);
      n.negate(n);
      this.faceNormals[i] = n;
      const vertex = this.vertices[this.faces[i][0]];

      if (n.dot(vertex) < 0) {
        console.error(`.faceNormals[${i}] = Vec3(${n.toString()}) looks like it points into the shape? The vertices follow. Make sure they are ordered CCW around the normal, using the right hand rule.`);

        for (let j = 0; j < this.faces[i].length; j++) {
          console.warn(`.vertices[${this.faces[i][j]}] = Vec3(${this.vertices[this.faces[i][j]].toString()})`);
        }
      }
    }
  }
  /**
   * Compute the normal of a face from its vertices
   */


  getFaceNormal(i, target) {
    const f = this.faces[i];
    const va = this.vertices[f[0]];
    const vb = this.vertices[f[1]];
    const vc = this.vertices[f[2]];
    ConvexPolyhedron.computeNormal(va, vb, vc, target);
  }
  /**
   * Get face normal given 3 vertices
   */


  static computeNormal(va, vb, vc, target) {
    const cb = new Vec3();
    const ab = new Vec3();
    vb.vsub(va, ab);
    vc.vsub(vb, cb);
    cb.cross(ab, target);

    if (!target.isZero()) {
      target.normalize();
    }
  }
  /**
   * @param minDist Clamp distance
   * @param result The an array of contact point objects, see clipFaceAgainstHull
   */


  clipAgainstHull(posA, quatA, hullB, posB, quatB, separatingNormal, minDist, maxDist, result) {
    const WorldNormal = new Vec3();
    let closestFaceB = -1;
    let dmax = -Number.MAX_VALUE;

    for (let face = 0; face < hullB.faces.length; face++) {
      WorldNormal.copy(hullB.faceNormals[face]);
      quatB.vmult(WorldNormal, WorldNormal);
      const d = WorldNormal.dot(separatingNormal);

      if (d > dmax) {
        dmax = d;
        closestFaceB = face;
      }
    }

    const worldVertsB1 = [];

    for (let i = 0; i < hullB.faces[closestFaceB].length; i++) {
      const b = hullB.vertices[hullB.faces[closestFaceB][i]];
      const worldb = new Vec3();
      worldb.copy(b);
      quatB.vmult(worldb, worldb);
      posB.vadd(worldb, worldb);
      worldVertsB1.push(worldb);
    }

    if (closestFaceB >= 0) {
      this.clipFaceAgainstHull(separatingNormal, posA, quatA, worldVertsB1, minDist, maxDist, result);
    }
  }
  /**
   * Find the separating axis between this hull and another
   * @param target The target vector to save the axis in
   * @return Returns false if a separation is found, else true
   */


  findSeparatingAxis(hullB, posA, quatA, posB, quatB, target, faceListA, faceListB) {
    const faceANormalWS3 = new Vec3();
    const Worldnormal1 = new Vec3();
    const deltaC = new Vec3();
    const worldEdge0 = new Vec3();
    const worldEdge1 = new Vec3();
    const Cross = new Vec3();
    let dmin = Number.MAX_VALUE;
    const hullA = this;

    if (!hullA.uniqueAxes) {
      const numFacesA = faceListA ? faceListA.length : hullA.faces.length; // Test face normals from hullA

      for (let i = 0; i < numFacesA; i++) {
        const fi = faceListA ? faceListA[i] : i; // Get world face normal

        faceANormalWS3.copy(hullA.faceNormals[fi]);
        quatA.vmult(faceANormalWS3, faceANormalWS3);
        const d = hullA.testSepAxis(faceANormalWS3, hullB, posA, quatA, posB, quatB);

        if (d === false) {
          return false;
        }

        if (d < dmin) {
          dmin = d;
          target.copy(faceANormalWS3);
        }
      }
    } else {
      // Test unique axes
      for (let i = 0; i !== hullA.uniqueAxes.length; i++) {
        // Get world axis
        quatA.vmult(hullA.uniqueAxes[i], faceANormalWS3);
        const d = hullA.testSepAxis(faceANormalWS3, hullB, posA, quatA, posB, quatB);

        if (d === false) {
          return false;
        }

        if (d < dmin) {
          dmin = d;
          target.copy(faceANormalWS3);
        }
      }
    }

    if (!hullB.uniqueAxes) {
      // Test face normals from hullB
      const numFacesB = faceListB ? faceListB.length : hullB.faces.length;

      for (let i = 0; i < numFacesB; i++) {
        const fi = faceListB ? faceListB[i] : i;
        Worldnormal1.copy(hullB.faceNormals[fi]);
        quatB.vmult(Worldnormal1, Worldnormal1);
        const d = hullA.testSepAxis(Worldnormal1, hullB, posA, quatA, posB, quatB);

        if (d === false) {
          return false;
        }

        if (d < dmin) {
          dmin = d;
          target.copy(Worldnormal1);
        }
      }
    } else {
      // Test unique axes in B
      for (let i = 0; i !== hullB.uniqueAxes.length; i++) {
        quatB.vmult(hullB.uniqueAxes[i], Worldnormal1);
        const d = hullA.testSepAxis(Worldnormal1, hullB, posA, quatA, posB, quatB);

        if (d === false) {
          return false;
        }

        if (d < dmin) {
          dmin = d;
          target.copy(Worldnormal1);
        }
      }
    } // Test edges


    for (let e0 = 0; e0 !== hullA.uniqueEdges.length; e0++) {
      // Get world edge
      quatA.vmult(hullA.uniqueEdges[e0], worldEdge0);

      for (let e1 = 0; e1 !== hullB.uniqueEdges.length; e1++) {
        // Get world edge 2
        quatB.vmult(hullB.uniqueEdges[e1], worldEdge1);
        worldEdge0.cross(worldEdge1, Cross);

        if (!Cross.almostZero()) {
          Cross.normalize();
          const dist = hullA.testSepAxis(Cross, hullB, posA, quatA, posB, quatB);

          if (dist === false) {
            return false;
          }

          if (dist < dmin) {
            dmin = dist;
            target.copy(Cross);
          }
        }
      }
    }

    posB.vsub(posA, deltaC);

    if (deltaC.dot(target) > 0.0) {
      target.negate(target);
    }

    return true;
  }
  /**
   * Test separating axis against two hulls. Both hulls are projected onto the axis and the overlap size is returned if there is one.
   * @return The overlap depth, or FALSE if no penetration.
   */


  testSepAxis(axis, hullB, posA, quatA, posB, quatB) {
    const hullA = this;
    ConvexPolyhedron.project(hullA, axis, posA, quatA, maxminA);
    ConvexPolyhedron.project(hullB, axis, posB, quatB, maxminB);
    const maxA = maxminA[0];
    const minA = maxminA[1];
    const maxB = maxminB[0];
    const minB = maxminB[1];

    if (maxA < minB || maxB < minA) {
      return false; // Separated
    }

    const d0 = maxA - minB;
    const d1 = maxB - minA;
    const depth = d0 < d1 ? d0 : d1;
    return depth;
  }
  /**
   * calculateLocalInertia
   */


  calculateLocalInertia(mass, target) {
    // Approximate with box inertia
    // Exact inertia calculation is overkill, but see http://geometrictools.com/Documentation/PolyhedralMassProperties.pdf for the correct way to do it
    const aabbmax = new Vec3();
    const aabbmin = new Vec3();
    this.computeLocalAABB(aabbmin, aabbmax);
    const x = aabbmax.x - aabbmin.x;
    const y = aabbmax.y - aabbmin.y;
    const z = aabbmax.z - aabbmin.z;
    target.x = 1.0 / 12.0 * mass * (2 * y * 2 * y + 2 * z * 2 * z);
    target.y = 1.0 / 12.0 * mass * (2 * x * 2 * x + 2 * z * 2 * z);
    target.z = 1.0 / 12.0 * mass * (2 * y * 2 * y + 2 * x * 2 * x);
  }
  /**
   * @param face_i Index of the face
   */


  getPlaneConstantOfFace(face_i) {
    const f = this.faces[face_i];
    const n = this.faceNormals[face_i];
    const v = this.vertices[f[0]];
    const c = -n.dot(v);
    return c;
  }
  /**
   * Clip a face against a hull.
   * @param worldVertsB1 An array of Vec3 with vertices in the world frame.
   * @param minDist Distance clamping
   * @param Array result Array to store resulting contact points in. Will be objects with properties: point, depth, normal. These are represented in world coordinates.
   */


  clipFaceAgainstHull(separatingNormal, posA, quatA, worldVertsB1, minDist, maxDist, result) {
    const faceANormalWS = new Vec3();
    const edge0 = new Vec3();
    const WorldEdge0 = new Vec3();
    const worldPlaneAnormal1 = new Vec3();
    const planeNormalWS1 = new Vec3();
    const worldA1 = new Vec3();
    const localPlaneNormal = new Vec3();
    const planeNormalWS = new Vec3();
    const hullA = this;
    const worldVertsB2 = [];
    const pVtxIn = worldVertsB1;
    const pVtxOut = worldVertsB2;
    let closestFaceA = -1;
    let dmin = Number.MAX_VALUE; // Find the face with normal closest to the separating axis

    for (let face = 0; face < hullA.faces.length; face++) {
      faceANormalWS.copy(hullA.faceNormals[face]);
      quatA.vmult(faceANormalWS, faceANormalWS);
      const d = faceANormalWS.dot(separatingNormal);

      if (d < dmin) {
        dmin = d;
        closestFaceA = face;
      }
    }

    if (closestFaceA < 0) {
      return;
    } // Get the face and construct connected faces


    const polyA = hullA.faces[closestFaceA];
    polyA.connectedFaces = [];

    for (let i = 0; i < hullA.faces.length; i++) {
      for (let j = 0; j < hullA.faces[i].length; j++) {
        if (
        /* Sharing a vertex*/
        polyA.indexOf(hullA.faces[i][j]) !== -1 &&
        /* Not the one we are looking for connections from */
        i !== closestFaceA &&
        /* Not already added */
        polyA.connectedFaces.indexOf(i) === -1) {
          polyA.connectedFaces.push(i);
        }
      }
    } // Clip the polygon to the back of the planes of all faces of hull A,
    // that are adjacent to the witness face


    const numVerticesA = polyA.length;

    for (let i = 0; i < numVerticesA; i++) {
      const a = hullA.vertices[polyA[i]];
      const b = hullA.vertices[polyA[(i + 1) % numVerticesA]];
      a.vsub(b, edge0);
      WorldEdge0.copy(edge0);
      quatA.vmult(WorldEdge0, WorldEdge0);
      posA.vadd(WorldEdge0, WorldEdge0);
      worldPlaneAnormal1.copy(this.faceNormals[closestFaceA]);
      quatA.vmult(worldPlaneAnormal1, worldPlaneAnormal1);
      posA.vadd(worldPlaneAnormal1, worldPlaneAnormal1);
      WorldEdge0.cross(worldPlaneAnormal1, planeNormalWS1);
      planeNormalWS1.negate(planeNormalWS1);
      worldA1.copy(a);
      quatA.vmult(worldA1, worldA1);
      posA.vadd(worldA1, worldA1);
      const otherFace = polyA.connectedFaces[i];
      localPlaneNormal.copy(this.faceNormals[otherFace]);
      const localPlaneEq = this.getPlaneConstantOfFace(otherFace);
      planeNormalWS.copy(localPlaneNormal);
      quatA.vmult(planeNormalWS, planeNormalWS);
      const planeEqWS = localPlaneEq - planeNormalWS.dot(posA); // Clip face against our constructed plane

      this.clipFaceAgainstPlane(pVtxIn, pVtxOut, planeNormalWS, planeEqWS); // Throw away all clipped points, but save the remaining until next clip

      while (pVtxIn.length) {
        pVtxIn.shift();
      }

      while (pVtxOut.length) {
        pVtxIn.push(pVtxOut.shift());
      }
    } // only keep contact points that are behind the witness face


    localPlaneNormal.copy(this.faceNormals[closestFaceA]);
    const localPlaneEq = this.getPlaneConstantOfFace(closestFaceA);
    planeNormalWS.copy(localPlaneNormal);
    quatA.vmult(planeNormalWS, planeNormalWS);
    const planeEqWS = localPlaneEq - planeNormalWS.dot(posA);

    for (let i = 0; i < pVtxIn.length; i++) {
      let depth = planeNormalWS.dot(pVtxIn[i]) + planeEqWS; // ???

      if (depth <= minDist) {
        console.log(`clamped: depth=${depth} to minDist=${minDist}`);
        depth = minDist;
      }

      if (depth <= maxDist) {
        const point = pVtxIn[i];

        if (depth <= 1e-6) {
          const p = {
            point,
            normal: planeNormalWS,
            depth
          };
          result.push(p);
        }
      }
    }
  }
  /**
   * Clip a face in a hull against the back of a plane.
   * @param planeConstant The constant in the mathematical plane equation
   */


  clipFaceAgainstPlane(inVertices, outVertices, planeNormal, planeConstant) {
    let n_dot_first;
    let n_dot_last;
    const numVerts = inVertices.length;

    if (numVerts < 2) {
      return outVertices;
    }

    let firstVertex = inVertices[inVertices.length - 1];
    let lastVertex = inVertices[0];
    n_dot_first = planeNormal.dot(firstVertex) + planeConstant;

    for (let vi = 0; vi < numVerts; vi++) {
      lastVertex = inVertices[vi];
      n_dot_last = planeNormal.dot(lastVertex) + planeConstant;

      if (n_dot_first < 0) {
        if (n_dot_last < 0) {
          // Start < 0, end < 0, so output lastVertex
          const newv = new Vec3();
          newv.copy(lastVertex);
          outVertices.push(newv);
        } else {
          // Start < 0, end >= 0, so output intersection
          const newv = new Vec3();
          firstVertex.lerp(lastVertex, n_dot_first / (n_dot_first - n_dot_last), newv);
          outVertices.push(newv);
        }
      } else {
        if (n_dot_last < 0) {
          // Start >= 0, end < 0 so output intersection and end
          const newv = new Vec3();
          firstVertex.lerp(lastVertex, n_dot_first / (n_dot_first - n_dot_last), newv);
          outVertices.push(newv);
          outVertices.push(lastVertex);
        }
      }

      firstVertex = lastVertex;
      n_dot_first = n_dot_last;
    }

    return outVertices;
  }
  /**
   * Updates `.worldVertices` and sets `.worldVerticesNeedsUpdate` to false.
   */


  computeWorldVertices(position, quat) {
    while (this.worldVertices.length < this.vertices.length) {
      this.worldVertices.push(new Vec3());
    }

    const verts = this.vertices;
    const worldVerts = this.worldVertices;

    for (let i = 0; i !== this.vertices.length; i++) {
      quat.vmult(verts[i], worldVerts[i]);
      position.vadd(worldVerts[i], worldVerts[i]);
    }

    this.worldVerticesNeedsUpdate = false;
  }

  computeLocalAABB(aabbmin, aabbmax) {
    const vertices = this.vertices;
    aabbmin.set(Number.MAX_VALUE, Number.MAX_VALUE, Number.MAX_VALUE);
    aabbmax.set(-Number.MAX_VALUE, -Number.MAX_VALUE, -Number.MAX_VALUE);

    for (let i = 0; i < this.vertices.length; i++) {
      const v = vertices[i];

      if (v.x < aabbmin.x) {
        aabbmin.x = v.x;
      } else if (v.x > aabbmax.x) {
        aabbmax.x = v.x;
      }

      if (v.y < aabbmin.y) {
        aabbmin.y = v.y;
      } else if (v.y > aabbmax.y) {
        aabbmax.y = v.y;
      }

      if (v.z < aabbmin.z) {
        aabbmin.z = v.z;
      } else if (v.z > aabbmax.z) {
        aabbmax.z = v.z;
      }
    }
  }
  /**
   * Updates `worldVertices` and sets `worldVerticesNeedsUpdate` to false.
   */


  computeWorldFaceNormals(quat) {
    const N = this.faceNormals.length;

    while (this.worldFaceNormals.length < N) {
      this.worldFaceNormals.push(new Vec3());
    }

    const normals = this.faceNormals;
    const worldNormals = this.worldFaceNormals;

    for (let i = 0; i !== N; i++) {
      quat.vmult(normals[i], worldNormals[i]);
    }

    this.worldFaceNormalsNeedsUpdate = false;
  }
  /**
   * updateBoundingSphereRadius
   */


  updateBoundingSphereRadius() {
    // Assume points are distributed with local (0,0,0) as center
    let max2 = 0;
    const verts = this.vertices;

    for (let i = 0; i !== verts.length; i++) {
      const norm2 = verts[i].lengthSquared();

      if (norm2 > max2) {
        max2 = norm2;
      }
    }

    this.boundingSphereRadius = Math.sqrt(max2);
  }
  /**
   * calculateWorldAABB
   */


  calculateWorldAABB(pos, quat, min, max) {
    const verts = this.vertices;
    let minx;
    let miny;
    let minz;
    let maxx;
    let maxy;
    let maxz;
    let tempWorldVertex = new Vec3();

    for (let i = 0; i < verts.length; i++) {
      tempWorldVertex.copy(verts[i]);
      quat.vmult(tempWorldVertex, tempWorldVertex);
      pos.vadd(tempWorldVertex, tempWorldVertex);
      const v = tempWorldVertex;

      if (minx === undefined || v.x < minx) {
        minx = v.x;
      }

      if (maxx === undefined || v.x > maxx) {
        maxx = v.x;
      }

      if (miny === undefined || v.y < miny) {
        miny = v.y;
      }

      if (maxy === undefined || v.y > maxy) {
        maxy = v.y;
      }

      if (minz === undefined || v.z < minz) {
        minz = v.z;
      }

      if (maxz === undefined || v.z > maxz) {
        maxz = v.z;
      }
    }

    min.set(minx, miny, minz);
    max.set(maxx, maxy, maxz);
  }
  /**
   * Get approximate convex volume
   */


  volume() {
    return 4.0 * Math.PI * this.boundingSphereRadius / 3.0;
  }
  /**
   * Get an average of all the vertices positions
   */


  getAveragePointLocal(target) {
    if (target === void 0) {
      target = new Vec3();
    }

    const verts = this.vertices;

    for (let i = 0; i < verts.length; i++) {
      target.vadd(verts[i], target);
    }

    target.scale(1 / verts.length, target);
    return target;
  }
  /**
   * Transform all local points. Will change the .vertices
   */


  transformAllPoints(offset, quat) {
    const n = this.vertices.length;
    const verts = this.vertices; // Apply rotation

    if (quat) {
      // Rotate vertices
      for (let i = 0; i < n; i++) {
        const v = verts[i];
        quat.vmult(v, v);
      } // Rotate face normals


      for (let i = 0; i < this.faceNormals.length; i++) {
        const v = this.faceNormals[i];
        quat.vmult(v, v);
      }
      /*
            // Rotate edges
            for(let i=0; i<this.uniqueEdges.length; i++){
                const v = this.uniqueEdges[i];
                quat.vmult(v,v);
            }*/

    } // Apply offset


    if (offset) {
      for (let i = 0; i < n; i++) {
        const v = verts[i];
        v.vadd(offset, v);
      }
    }
  }
  /**
   * Checks whether p is inside the polyhedra. Must be in local coords.
   * The point lies outside of the convex hull of the other points if and only if the direction
   * of all the vectors from it to those other points are on less than one half of a sphere around it.
   * @param p A point given in local coordinates
   */


  pointIsInside(p) {
    const verts = this.vertices;
    const faces = this.faces;
    const normals = this.faceNormals;
    const positiveResult = null;
    const pointInside = new Vec3();
    this.getAveragePointLocal(pointInside);

    for (let i = 0; i < this.faces.length; i++) {
      let n = normals[i];
      const v = verts[faces[i][0]]; // We only need one point in the face
      // This dot product determines which side of the edge the point is

      const vToP = new Vec3();
      p.vsub(v, vToP);
      const r1 = n.dot(vToP);
      const vToPointInside = new Vec3();
      pointInside.vsub(v, vToPointInside);
      const r2 = n.dot(vToPointInside);

      if (r1 < 0 && r2 > 0 || r1 > 0 && r2 < 0) {
        return false; // Encountered some other sign. Exit.
      }
    } // If we got here, all dot products were of the same sign.


    return positiveResult ? 1 : -1;
  }
  /**
   * Get max and min dot product of a convex hull at position (pos,quat) projected onto an axis.
   * Results are saved in the array maxmin.
   * @param result result[0] and result[1] will be set to maximum and minimum, respectively.
   */


  static project(shape, axis, pos, quat, result) {
    const n = shape.vertices.length;
    project_worldVertex;
    const localAxis = project_localAxis;
    let max = 0;
    let min = 0;
    const localOrigin = project_localOrigin;
    const vs = shape.vertices;
    localOrigin.setZero(); // Transform the axis to local

    Transform.vectorToLocalFrame(pos, quat, axis, localAxis);
    Transform.pointToLocalFrame(pos, quat, localOrigin, localOrigin);
    const add = localOrigin.dot(localAxis);
    min = max = vs[0].dot(localAxis);

    for (let i = 1; i < n; i++) {
      const val = vs[i].dot(localAxis);

      if (val > max) {
        max = val;
      }

      if (val < min) {
        min = val;
      }
    }

    min -= add;
    max -= add;

    if (min > max) {
      // Inconsistent - swap
      const temp = min;
      min = max;
      max = temp;
    } // Output


    result[0] = max;
    result[1] = min;
  }

}
const maxminA = [];
const maxminB = [];
const project_worldVertex = new Vec3();
const project_localAxis = new Vec3();
const project_localOrigin = new Vec3();

/**
 * A 3d box shape.
 * @example
 *     const size = 1
 *     const halfExtents = new CANNON.Vec3(size, size, size)
 *     const boxShape = new CANNON.Box(halfExtents)
 *     const boxBody = new CANNON.Body({ mass: 1, shape: boxShape })
 *     world.addBody(boxBody)
 */
class Box extends Shape {
  /**
   * The half extents of the box.
   */

  /**
   * Used by the contact generator to make contacts with other convex polyhedra for example.
   */
  constructor(halfExtents) {
    super({
      type: Shape.types.BOX
    });
    this.halfExtents = halfExtents;
    this.convexPolyhedronRepresentation = null;
    this.updateConvexPolyhedronRepresentation();
    this.updateBoundingSphereRadius();
  }
  /**
   * Updates the local convex polyhedron representation used for some collisions.
   */


  updateConvexPolyhedronRepresentation() {
    const sx = this.halfExtents.x;
    const sy = this.halfExtents.y;
    const sz = this.halfExtents.z;
    const V = Vec3;
    const vertices = [new V(-sx, -sy, -sz), new V(sx, -sy, -sz), new V(sx, sy, -sz), new V(-sx, sy, -sz), new V(-sx, -sy, sz), new V(sx, -sy, sz), new V(sx, sy, sz), new V(-sx, sy, sz)];
    const faces = [[3, 2, 1, 0], // -z
    [4, 5, 6, 7], // +z
    [5, 4, 0, 1], // -y
    [2, 3, 7, 6], // +y
    [0, 4, 7, 3], // -x
    [1, 2, 6, 5] // +x
    ];
    const axes = [new V(0, 0, 1), new V(0, 1, 0), new V(1, 0, 0)];
    const h = new ConvexPolyhedron({
      vertices,
      faces,
      axes
    });
    this.convexPolyhedronRepresentation = h;
    h.material = this.material;
  }
  /**
   * Calculate the inertia of the box.
   */


  calculateLocalInertia(mass, target) {
    if (target === void 0) {
      target = new Vec3();
    }

    Box.calculateInertia(this.halfExtents, mass, target);
    return target;
  }

  static calculateInertia(halfExtents, mass, target) {
    const e = halfExtents;
    target.x = 1.0 / 12.0 * mass * (2 * e.y * 2 * e.y + 2 * e.z * 2 * e.z);
    target.y = 1.0 / 12.0 * mass * (2 * e.x * 2 * e.x + 2 * e.z * 2 * e.z);
    target.z = 1.0 / 12.0 * mass * (2 * e.y * 2 * e.y + 2 * e.x * 2 * e.x);
  }
  /**
   * Get the box 6 side normals
   * @param sixTargetVectors An array of 6 vectors, to store the resulting side normals in.
   * @param quat Orientation to apply to the normal vectors. If not provided, the vectors will be in respect to the local frame.
   */


  getSideNormals(sixTargetVectors, quat) {
    const sides = sixTargetVectors;
    const ex = this.halfExtents;
    sides[0].set(ex.x, 0, 0);
    sides[1].set(0, ex.y, 0);
    sides[2].set(0, 0, ex.z);
    sides[3].set(-ex.x, 0, 0);
    sides[4].set(0, -ex.y, 0);
    sides[5].set(0, 0, -ex.z);

    if (quat !== undefined) {
      for (let i = 0; i !== sides.length; i++) {
        quat.vmult(sides[i], sides[i]);
      }
    }

    return sides;
  }
  /**
   * Returns the volume of the box.
   */


  volume() {
    return 8.0 * this.halfExtents.x * this.halfExtents.y * this.halfExtents.z;
  }
  /**
   * updateBoundingSphereRadius
   */


  updateBoundingSphereRadius() {
    this.boundingSphereRadius = this.halfExtents.length();
  }
  /**
   * forEachWorldCorner
   */


  forEachWorldCorner(pos, quat, callback) {
    const e = this.halfExtents;
    const corners = [[e.x, e.y, e.z], [-e.x, e.y, e.z], [-e.x, -e.y, e.z], [-e.x, -e.y, -e.z], [e.x, -e.y, -e.z], [e.x, e.y, -e.z], [-e.x, e.y, -e.z], [e.x, -e.y, e.z]];

    for (let i = 0; i < corners.length; i++) {
      worldCornerTempPos.set(corners[i][0], corners[i][1], corners[i][2]);
      quat.vmult(worldCornerTempPos, worldCornerTempPos);
      pos.vadd(worldCornerTempPos, worldCornerTempPos);
      callback(worldCornerTempPos.x, worldCornerTempPos.y, worldCornerTempPos.z);
    }
  }
  /**
   * calculateWorldAABB
   */


  calculateWorldAABB(pos, quat, min, max) {
    const e = this.halfExtents;
    worldCornersTemp[0].set(e.x, e.y, e.z);
    worldCornersTemp[1].set(-e.x, e.y, e.z);
    worldCornersTemp[2].set(-e.x, -e.y, e.z);
    worldCornersTemp[3].set(-e.x, -e.y, -e.z);
    worldCornersTemp[4].set(e.x, -e.y, -e.z);
    worldCornersTemp[5].set(e.x, e.y, -e.z);
    worldCornersTemp[6].set(-e.x, e.y, -e.z);
    worldCornersTemp[7].set(e.x, -e.y, e.z);
    const wc = worldCornersTemp[0];
    quat.vmult(wc, wc);
    pos.vadd(wc, wc);
    max.copy(wc);
    min.copy(wc);

    for (let i = 1; i < 8; i++) {
      const wc = worldCornersTemp[i];
      quat.vmult(wc, wc);
      pos.vadd(wc, wc);
      const x = wc.x;
      const y = wc.y;
      const z = wc.z;

      if (x > max.x) {
        max.x = x;
      }

      if (y > max.y) {
        max.y = y;
      }

      if (z > max.z) {
        max.z = z;
      }

      if (x < min.x) {
        min.x = x;
      }

      if (y < min.y) {
        min.y = y;
      }

      if (z < min.z) {
        min.z = z;
      }
    } // Get each axis max
    // min.set(Infinity,Infinity,Infinity);
    // max.set(-Infinity,-Infinity,-Infinity);
    // this.forEachWorldCorner(pos,quat,function(x,y,z){
    //     if(x > max.x){
    //         max.x = x;
    //     }
    //     if(y > max.y){
    //         max.y = y;
    //     }
    //     if(z > max.z){
    //         max.z = z;
    //     }
    //     if(x < min.x){
    //         min.x = x;
    //     }
    //     if(y < min.y){
    //         min.y = y;
    //     }
    //     if(z < min.z){
    //         min.z = z;
    //     }
    // });

  }

}
const worldCornerTempPos = new Vec3();
const worldCornersTemp = [new Vec3(), new Vec3(), new Vec3(), new Vec3(), new Vec3(), new Vec3(), new Vec3(), new Vec3()];

/**
 * BODY_TYPES
 */
const BODY_TYPES = {
  /** DYNAMIC */
  DYNAMIC: 1,

  /** STATIC */
  STATIC: 2,

  /** KINEMATIC */
  KINEMATIC: 4
};
/**
 * BodyType
 */

/**
 * BODY_SLEEP_STATES
 */
const BODY_SLEEP_STATES = {
  /** AWAKE */
  AWAKE: 0,

  /** SLEEPY */
  SLEEPY: 1,

  /** SLEEPING */
  SLEEPING: 2
};
/**
 * BodySleepState
 */

/**
 * Base class for all body types.
 * @example
 *     const shape = new CANNON.Sphere(1)
 *     const body = new CANNON.Body({
 *       mass: 1,
 *       shape,
 *     })
 *     world.addBody(body)
 */
class Body extends EventTarget {
  /**
   * Dispatched after two bodies collide. This event is dispatched on each
   * of the two bodies involved in the collision.
   * @event collide
   * @param body The body that was involved in the collision.
   * @param contact The details of the collision.
   */

  /**
   * A dynamic body is fully simulated. Can be moved manually by the user, but normally they move according to forces. A dynamic body can collide with all body types. A dynamic body always has finite, non-zero mass.
   */

  /**
   * A static body does not move during simulation and behaves as if it has infinite mass. Static bodies can be moved manually by setting the position of the body. The velocity of a static body is always zero. Static bodies do not collide with other static or kinematic bodies.
   */

  /**
   * A kinematic body moves under simulation according to its velocity. They do not respond to forces. They can be moved manually, but normally a kinematic body is moved by setting its velocity. A kinematic body behaves as if it has infinite mass. Kinematic bodies do not collide with other static or kinematic bodies.
   */

  /**
   * AWAKE
   */

  /**
   * SLEEPY
   */

  /**
   * SLEEPING
   */

  /**
   * Dispatched after a sleeping body has woken up.
   * @event wakeup
   */

  /**
   * Dispatched after a body has gone in to the sleepy state.
   * @event sleepy
   */

  /**
   * Dispatched after a body has fallen asleep.
   * @event sleep
   */
  constructor(options) {
    if (options === void 0) {
      options = {};
    }

    super();
    this.id = Body.idCounter++;
    this.index = -1;
    this.world = null;
    this.vlambda = new Vec3();
    this.collisionFilterGroup = typeof options.collisionFilterGroup === 'number' ? options.collisionFilterGroup : 1;
    this.collisionFilterMask = typeof options.collisionFilterMask === 'number' ? options.collisionFilterMask : -1;
    this.collisionResponse = typeof options.collisionResponse === 'boolean' ? options.collisionResponse : true;
    this.position = new Vec3();
    this.previousPosition = new Vec3();
    this.interpolatedPosition = new Vec3();
    this.initPosition = new Vec3();

    if (options.position) {
      this.position.copy(options.position);
      this.previousPosition.copy(options.position);
      this.interpolatedPosition.copy(options.position);
      this.initPosition.copy(options.position);
    }

    this.velocity = new Vec3();

    if (options.velocity) {
      this.velocity.copy(options.velocity);
    }

    this.initVelocity = new Vec3();
    this.force = new Vec3();
    const mass = typeof options.mass === 'number' ? options.mass : 0;
    this.mass = mass;
    this.invMass = mass > 0 ? 1.0 / mass : 0;
    this.material = options.material || null;
    this.linearDamping = typeof options.linearDamping === 'number' ? options.linearDamping : 0.01;
    this.type = mass <= 0.0 ? Body.STATIC : Body.DYNAMIC;

    if (typeof options.type === typeof Body.STATIC) {
      this.type = options.type;
    }

    this.allowSleep = typeof options.allowSleep !== 'undefined' ? options.allowSleep : true;
    this.sleepState = Body.AWAKE;
    this.sleepSpeedLimit = typeof options.sleepSpeedLimit !== 'undefined' ? options.sleepSpeedLimit : 0.1;
    this.sleepTimeLimit = typeof options.sleepTimeLimit !== 'undefined' ? options.sleepTimeLimit : 1;
    this.timeLastSleepy = 0;
    this.wakeUpAfterNarrowphase = false;
    this.torque = new Vec3();
    this.quaternion = new Quaternion();
    this.initQuaternion = new Quaternion();
    this.previousQuaternion = new Quaternion();
    this.interpolatedQuaternion = new Quaternion();

    if (options.quaternion) {
      this.quaternion.copy(options.quaternion);
      this.initQuaternion.copy(options.quaternion);
      this.previousQuaternion.copy(options.quaternion);
      this.interpolatedQuaternion.copy(options.quaternion);
    }

    this.angularVelocity = new Vec3();

    if (options.angularVelocity) {
      this.angularVelocity.copy(options.angularVelocity);
    }

    this.initAngularVelocity = new Vec3();
    this.shapes = [];
    this.shapeOffsets = [];
    this.shapeOrientations = [];
    this.inertia = new Vec3();
    this.invInertia = new Vec3();
    this.invInertiaWorld = new Mat3();
    this.invMassSolve = 0;
    this.invInertiaSolve = new Vec3();
    this.invInertiaWorldSolve = new Mat3();
    this.fixedRotation = typeof options.fixedRotation !== 'undefined' ? options.fixedRotation : false;
    this.angularDamping = typeof options.angularDamping !== 'undefined' ? options.angularDamping : 0.01;
    this.linearFactor = new Vec3(1, 1, 1);

    if (options.linearFactor) {
      this.linearFactor.copy(options.linearFactor);
    }

    this.angularFactor = new Vec3(1, 1, 1);

    if (options.angularFactor) {
      this.angularFactor.copy(options.angularFactor);
    }

    this.aabb = new AABB();
    this.aabbNeedsUpdate = true;
    this.boundingRadius = 0;
    this.wlambda = new Vec3();
    this.isTrigger = Boolean(options.isTrigger);

    if (options.shape) {
      this.addShape(options.shape);
    }

    this.updateMassProperties();
  }
  /**
   * Wake the body up.
   */


  wakeUp() {
    const prevState = this.sleepState;
    this.sleepState = Body.AWAKE;
    this.wakeUpAfterNarrowphase = false;

    if (prevState === Body.SLEEPING) {
      this.dispatchEvent(Body.wakeupEvent);
    }
  }
  /**
   * Force body sleep
   */


  sleep() {
    this.sleepState = Body.SLEEPING;
    this.velocity.set(0, 0, 0);
    this.angularVelocity.set(0, 0, 0);
    this.wakeUpAfterNarrowphase = false;
  }
  /**
   * Called every timestep to update internal sleep timer and change sleep state if needed.
   * @param time The world time in seconds
   */


  sleepTick(time) {
    if (this.allowSleep) {
      const sleepState = this.sleepState;
      const speedSquared = this.velocity.lengthSquared() + this.angularVelocity.lengthSquared();
      const speedLimitSquared = this.sleepSpeedLimit ** 2;

      if (sleepState === Body.AWAKE && speedSquared < speedLimitSquared) {
        this.sleepState = Body.SLEEPY; // Sleepy

        this.timeLastSleepy = time;
        this.dispatchEvent(Body.sleepyEvent);
      } else if (sleepState === Body.SLEEPY && speedSquared > speedLimitSquared) {
        this.wakeUp(); // Wake up
      } else if (sleepState === Body.SLEEPY && time - this.timeLastSleepy > this.sleepTimeLimit) {
        this.sleep(); // Sleeping

        this.dispatchEvent(Body.sleepEvent);
      }
    }
  }
  /**
   * If the body is sleeping, it should be immovable / have infinite mass during solve. We solve it by having a separate "solve mass".
   */


  updateSolveMassProperties() {
    if (this.sleepState === Body.SLEEPING || this.type === Body.KINEMATIC) {
      this.invMassSolve = 0;
      this.invInertiaSolve.setZero();
      this.invInertiaWorldSolve.setZero();
    } else {
      this.invMassSolve = this.invMass;
      this.invInertiaSolve.copy(this.invInertia);
      this.invInertiaWorldSolve.copy(this.invInertiaWorld);
    }
  }
  /**
   * Convert a world point to local body frame.
   */


  pointToLocalFrame(worldPoint, result) {
    if (result === void 0) {
      result = new Vec3();
    }

    worldPoint.vsub(this.position, result);
    this.quaternion.conjugate().vmult(result, result);
    return result;
  }
  /**
   * Convert a world vector to local body frame.
   */


  vectorToLocalFrame(worldVector, result) {
    if (result === void 0) {
      result = new Vec3();
    }

    this.quaternion.conjugate().vmult(worldVector, result);
    return result;
  }
  /**
   * Convert a local body point to world frame.
   */


  pointToWorldFrame(localPoint, result) {
    if (result === void 0) {
      result = new Vec3();
    }

    this.quaternion.vmult(localPoint, result);
    result.vadd(this.position, result);
    return result;
  }
  /**
   * Convert a local body point to world frame.
   */


  vectorToWorldFrame(localVector, result) {
    if (result === void 0) {
      result = new Vec3();
    }

    this.quaternion.vmult(localVector, result);
    return result;
  }
  /**
   * Add a shape to the body with a local offset and orientation.
   * @return The body object, for chainability.
   */


  addShape(shape, _offset, _orientation) {
    const offset = new Vec3();
    const orientation = new Quaternion();

    if (_offset) {
      offset.copy(_offset);
    }

    if (_orientation) {
      orientation.copy(_orientation);
    }

    this.shapes.push(shape);
    this.shapeOffsets.push(offset);
    this.shapeOrientations.push(orientation);
    this.updateMassProperties();
    this.updateBoundingRadius();
    this.aabbNeedsUpdate = true;
    shape.body = this;
    return this;
  }
  /**
   * Remove a shape from the body.
   * @return The body object, for chainability.
   */


  removeShape(shape) {
    const index = this.shapes.indexOf(shape);

    if (index === -1) {
      console.warn('Shape does not belong to the body');
      return this;
    }

    this.shapes.splice(index, 1);
    this.shapeOffsets.splice(index, 1);
    this.shapeOrientations.splice(index, 1);
    this.updateMassProperties();
    this.updateBoundingRadius();
    this.aabbNeedsUpdate = true;
    shape.body = null;
    return this;
  }
  /**
   * Update the bounding radius of the body. Should be done if any of the shapes are changed.
   */


  updateBoundingRadius() {
    const shapes = this.shapes;
    const shapeOffsets = this.shapeOffsets;
    const N = shapes.length;
    let radius = 0;

    for (let i = 0; i !== N; i++) {
      const shape = shapes[i];
      shape.updateBoundingSphereRadius();
      const offset = shapeOffsets[i].length();
      const r = shape.boundingSphereRadius;

      if (offset + r > radius) {
        radius = offset + r;
      }
    }

    this.boundingRadius = radius;
  }
  /**
   * Updates the .aabb
   */


  updateAABB() {
    const shapes = this.shapes;
    const shapeOffsets = this.shapeOffsets;
    const shapeOrientations = this.shapeOrientations;
    const N = shapes.length;
    const offset = tmpVec;
    const orientation = tmpQuat;
    const bodyQuat = this.quaternion;
    const aabb = this.aabb;
    const shapeAABB = updateAABB_shapeAABB;

    for (let i = 0; i !== N; i++) {
      const shape = shapes[i]; // Get shape world position

      bodyQuat.vmult(shapeOffsets[i], offset);
      offset.vadd(this.position, offset); // Get shape world quaternion

      bodyQuat.mult(shapeOrientations[i], orientation); // Get shape AABB

      shape.calculateWorldAABB(offset, orientation, shapeAABB.lowerBound, shapeAABB.upperBound);

      if (i === 0) {
        aabb.copy(shapeAABB);
      } else {
        aabb.extend(shapeAABB);
      }
    }

    this.aabbNeedsUpdate = false;
  }
  /**
   * Update `.inertiaWorld` and `.invInertiaWorld`
   */


  updateInertiaWorld(force) {
    const I = this.invInertia;

    if (I.x === I.y && I.y === I.z && !force) ; else {
      const m1 = uiw_m1;
      const m2 = uiw_m2;
      uiw_m3;
      m1.setRotationFromQuaternion(this.quaternion);
      m1.transpose(m2);
      m1.scale(I, m1);
      m1.mmult(m2, this.invInertiaWorld);
    }
  }
  /**
   * Apply force to a point of the body. This could for example be a point on the Body surface.
   * Applying force this way will add to Body.force and Body.torque.
   * @param force The amount of force to add.
   * @param relativePoint A point relative to the center of mass to apply the force on.
   */


  applyForce(force, relativePoint) {
    if (relativePoint === void 0) {
      relativePoint = new Vec3();
    }

    // Needed?
    if (this.type !== Body.DYNAMIC) {
      return;
    }

    if (this.sleepState === Body.SLEEPING) {
      this.wakeUp();
    } // Compute produced rotational force


    const rotForce = Body_applyForce_rotForce;
    relativePoint.cross(force, rotForce); // Add linear force

    this.force.vadd(force, this.force); // Add rotational force

    this.torque.vadd(rotForce, this.torque);
  }
  /**
   * Apply force to a local point in the body.
   * @param force The force vector to apply, defined locally in the body frame.
   * @param localPoint A local point in the body to apply the force on.
   */


  applyLocalForce(localForce, localPoint) {
    if (localPoint === void 0) {
      localPoint = new Vec3();
    }

    if (this.type !== Body.DYNAMIC) {
      return;
    }

    const worldForce = Body_applyLocalForce_worldForce;
    const relativePointWorld = Body_applyLocalForce_relativePointWorld; // Transform the force vector to world space

    this.vectorToWorldFrame(localForce, worldForce);
    this.vectorToWorldFrame(localPoint, relativePointWorld);
    this.applyForce(worldForce, relativePointWorld);
  }
  /**
   * Apply torque to the body.
   * @param torque The amount of torque to add.
   */


  applyTorque(torque) {
    if (this.type !== Body.DYNAMIC) {
      return;
    }

    if (this.sleepState === Body.SLEEPING) {
      this.wakeUp();
    } // Add rotational force


    this.torque.vadd(torque, this.torque);
  }
  /**
   * Apply impulse to a point of the body. This could for example be a point on the Body surface.
   * An impulse is a force added to a body during a short period of time (impulse = force * time).
   * Impulses will be added to Body.velocity and Body.angularVelocity.
   * @param impulse The amount of impulse to add.
   * @param relativePoint A point relative to the center of mass to apply the force on.
   */


  applyImpulse(impulse, relativePoint) {
    if (relativePoint === void 0) {
      relativePoint = new Vec3();
    }

    if (this.type !== Body.DYNAMIC) {
      return;
    }

    if (this.sleepState === Body.SLEEPING) {
      this.wakeUp();
    } // Compute point position relative to the body center


    const r = relativePoint; // Compute produced central impulse velocity

    const velo = Body_applyImpulse_velo;
    velo.copy(impulse);
    velo.scale(this.invMass, velo); // Add linear impulse

    this.velocity.vadd(velo, this.velocity); // Compute produced rotational impulse velocity

    const rotVelo = Body_applyImpulse_rotVelo;
    r.cross(impulse, rotVelo);
    /*
     rotVelo.x *= this.invInertia.x;
     rotVelo.y *= this.invInertia.y;
     rotVelo.z *= this.invInertia.z;
     */

    this.invInertiaWorld.vmult(rotVelo, rotVelo); // Add rotational Impulse

    this.angularVelocity.vadd(rotVelo, this.angularVelocity);
  }
  /**
   * Apply locally-defined impulse to a local point in the body.
   * @param force The force vector to apply, defined locally in the body frame.
   * @param localPoint A local point in the body to apply the force on.
   */


  applyLocalImpulse(localImpulse, localPoint) {
    if (localPoint === void 0) {
      localPoint = new Vec3();
    }

    if (this.type !== Body.DYNAMIC) {
      return;
    }

    const worldImpulse = Body_applyLocalImpulse_worldImpulse;
    const relativePointWorld = Body_applyLocalImpulse_relativePoint; // Transform the force vector to world space

    this.vectorToWorldFrame(localImpulse, worldImpulse);
    this.vectorToWorldFrame(localPoint, relativePointWorld);
    this.applyImpulse(worldImpulse, relativePointWorld);
  }
  /**
   * Should be called whenever you change the body shape or mass.
   */


  updateMassProperties() {
    const halfExtents = Body_updateMassProperties_halfExtents;
    this.invMass = this.mass > 0 ? 1.0 / this.mass : 0;
    const I = this.inertia;
    const fixed = this.fixedRotation; // Approximate with AABB box

    this.updateAABB();
    halfExtents.set((this.aabb.upperBound.x - this.aabb.lowerBound.x) / 2, (this.aabb.upperBound.y - this.aabb.lowerBound.y) / 2, (this.aabb.upperBound.z - this.aabb.lowerBound.z) / 2);
    Box.calculateInertia(halfExtents, this.mass, I);
    this.invInertia.set(I.x > 0 && !fixed ? 1.0 / I.x : 0, I.y > 0 && !fixed ? 1.0 / I.y : 0, I.z > 0 && !fixed ? 1.0 / I.z : 0);
    this.updateInertiaWorld(true);
  }
  /**
   * Get world velocity of a point in the body.
   * @param worldPoint
   * @param result
   * @return The result vector.
   */


  getVelocityAtWorldPoint(worldPoint, result) {
    const r = new Vec3();
    worldPoint.vsub(this.position, r);
    this.angularVelocity.cross(r, result);
    this.velocity.vadd(result, result);
    return result;
  }
  /**
   * Move the body forward in time.
   * @param dt Time step
   * @param quatNormalize Set to true to normalize the body quaternion
   * @param quatNormalizeFast If the quaternion should be normalized using "fast" quaternion normalization
   */


  integrate(dt, quatNormalize, quatNormalizeFast) {
    // Save previous position
    this.previousPosition.copy(this.position);
    this.previousQuaternion.copy(this.quaternion);

    if (!(this.type === Body.DYNAMIC || this.type === Body.KINEMATIC) || this.sleepState === Body.SLEEPING) {
      // Only for dynamic
      return;
    }

    const velo = this.velocity;
    const angularVelo = this.angularVelocity;
    const pos = this.position;
    const force = this.force;
    const torque = this.torque;
    const quat = this.quaternion;
    const invMass = this.invMass;
    const invInertia = this.invInertiaWorld;
    const linearFactor = this.linearFactor;
    const iMdt = invMass * dt;
    velo.x += force.x * iMdt * linearFactor.x;
    velo.y += force.y * iMdt * linearFactor.y;
    velo.z += force.z * iMdt * linearFactor.z;
    const e = invInertia.elements;
    const angularFactor = this.angularFactor;
    const tx = torque.x * angularFactor.x;
    const ty = torque.y * angularFactor.y;
    const tz = torque.z * angularFactor.z;
    angularVelo.x += dt * (e[0] * tx + e[1] * ty + e[2] * tz);
    angularVelo.y += dt * (e[3] * tx + e[4] * ty + e[5] * tz);
    angularVelo.z += dt * (e[6] * tx + e[7] * ty + e[8] * tz); // Use new velocity  - leap frog

    pos.x += velo.x * dt;
    pos.y += velo.y * dt;
    pos.z += velo.z * dt;
    quat.integrate(this.angularVelocity, dt, this.angularFactor, quat);

    if (quatNormalize) {
      if (quatNormalizeFast) {
        quat.normalizeFast();
      } else {
        quat.normalize();
      }
    }

    this.aabbNeedsUpdate = true; // Update world inertia

    this.updateInertiaWorld();
  }

}
Body.idCounter = 0;
Body.COLLIDE_EVENT_NAME = 'collide';
Body.DYNAMIC = BODY_TYPES.DYNAMIC;
Body.STATIC = BODY_TYPES.STATIC;
Body.KINEMATIC = BODY_TYPES.KINEMATIC;
Body.AWAKE = BODY_SLEEP_STATES.AWAKE;
Body.SLEEPY = BODY_SLEEP_STATES.SLEEPY;
Body.SLEEPING = BODY_SLEEP_STATES.SLEEPING;
Body.wakeupEvent = {
  type: 'wakeup'
};
Body.sleepyEvent = {
  type: 'sleepy'
};
Body.sleepEvent = {
  type: 'sleep'
};
const tmpVec = new Vec3();
const tmpQuat = new Quaternion();
const updateAABB_shapeAABB = new AABB();
const uiw_m1 = new Mat3();
const uiw_m2 = new Mat3();
const uiw_m3 = new Mat3();
const Body_applyForce_rotForce = new Vec3();
const Body_applyLocalForce_worldForce = new Vec3();
const Body_applyLocalForce_relativePointWorld = new Vec3();
const Body_applyImpulse_velo = new Vec3();
const Body_applyImpulse_rotVelo = new Vec3();
const Body_applyLocalImpulse_worldImpulse = new Vec3();
const Body_applyLocalImpulse_relativePoint = new Vec3();
const Body_updateMassProperties_halfExtents = new Vec3();

/**
 * Base class for broadphase implementations
 * @author schteppe
 */
class Broadphase {
  /**
   * The world to search for collisions in.
   */

  /**
   * If set to true, the broadphase uses bounding boxes for intersection tests, else it uses bounding spheres.
   */

  /**
   * Set to true if the objects in the world moved.
   */
  constructor() {
    this.world = null;
    this.useBoundingBoxes = false;
    this.dirty = true;
  }
  /**
   * Get the collision pairs from the world
   * @param world The world to search in
   * @param p1 Empty array to be filled with body objects
   * @param p2 Empty array to be filled with body objects
   */


  collisionPairs(world, p1, p2) {
    throw new Error('collisionPairs not implemented for this BroadPhase class!');
  }
  /**
   * Check if a body pair needs to be intersection tested at all.
   */


  needBroadphaseCollision(bodyA, bodyB) {
    // Check collision filter masks
    if ((bodyA.collisionFilterGroup & bodyB.collisionFilterMask) === 0 || (bodyB.collisionFilterGroup & bodyA.collisionFilterMask) === 0) {
      return false;
    } // Check types


    if (((bodyA.type & Body.STATIC) !== 0 || bodyA.sleepState === Body.SLEEPING) && ((bodyB.type & Body.STATIC) !== 0 || bodyB.sleepState === Body.SLEEPING)) {
      // Both bodies are static or sleeping. Skip.
      return false;
    }

    return true;
  }
  /**
   * Check if the bounding volumes of two bodies intersect.
   */


  intersectionTest(bodyA, bodyB, pairs1, pairs2) {
    if (this.useBoundingBoxes) {
      this.doBoundingBoxBroadphase(bodyA, bodyB, pairs1, pairs2);
    } else {
      this.doBoundingSphereBroadphase(bodyA, bodyB, pairs1, pairs2);
    }
  }
  /**
   * Check if the bounding spheres of two bodies are intersecting.
   * @param pairs1 bodyA is appended to this array if intersection
   * @param pairs2 bodyB is appended to this array if intersection
   */


  doBoundingSphereBroadphase(bodyA, bodyB, pairs1, pairs2) {
    const r = Broadphase_collisionPairs_r;
    bodyB.position.vsub(bodyA.position, r);
    const boundingRadiusSum2 = (bodyA.boundingRadius + bodyB.boundingRadius) ** 2;
    const norm2 = r.lengthSquared();

    if (norm2 < boundingRadiusSum2) {
      pairs1.push(bodyA);
      pairs2.push(bodyB);
    }
  }
  /**
   * Check if the bounding boxes of two bodies are intersecting.
   */


  doBoundingBoxBroadphase(bodyA, bodyB, pairs1, pairs2) {
    if (bodyA.aabbNeedsUpdate) {
      bodyA.updateAABB();
    }

    if (bodyB.aabbNeedsUpdate) {
      bodyB.updateAABB();
    } // Check AABB / AABB


    if (bodyA.aabb.overlaps(bodyB.aabb)) {
      pairs1.push(bodyA);
      pairs2.push(bodyB);
    }
  }
  /**
   * Removes duplicate pairs from the pair arrays.
   */


  makePairsUnique(pairs1, pairs2) {
    const t = Broadphase_makePairsUnique_temp;
    const p1 = Broadphase_makePairsUnique_p1;
    const p2 = Broadphase_makePairsUnique_p2;
    const N = pairs1.length;

    for (let i = 0; i !== N; i++) {
      p1[i] = pairs1[i];
      p2[i] = pairs2[i];
    }

    pairs1.length = 0;
    pairs2.length = 0;

    for (let i = 0; i !== N; i++) {
      const id1 = p1[i].id;
      const id2 = p2[i].id;
      const key = id1 < id2 ? `${id1},${id2}` : `${id2},${id1}`;
      t[key] = i;
      t.keys.push(key);
    }

    for (let i = 0; i !== t.keys.length; i++) {
      const key = t.keys.pop();
      const pairIndex = t[key];
      pairs1.push(p1[pairIndex]);
      pairs2.push(p2[pairIndex]);
      delete t[key];
    }
  }
  /**
   * To be implemented by subcasses
   */


  setWorld(world) {}
  /**
   * Check if the bounding spheres of two bodies overlap.
   */


  static boundingSphereCheck(bodyA, bodyB) {
    const dist = new Vec3(); // bsc_dist;

    bodyA.position.vsub(bodyB.position, dist);
    const sa = bodyA.shapes[0];
    const sb = bodyB.shapes[0];
    return Math.pow(sa.boundingSphereRadius + sb.boundingSphereRadius, 2) > dist.lengthSquared();
  }
  /**
   * Returns all the bodies within the AABB.
   */


  aabbQuery(world, aabb, result) {
    console.warn('.aabbQuery is not implemented in this Broadphase subclass.');
    return [];
  }

} // Temp objects

const Broadphase_collisionPairs_r = new Vec3();
new Vec3();
new Quaternion();
new Vec3();
const Broadphase_makePairsUnique_temp = {
  keys: []
};
const Broadphase_makePairsUnique_p1 = [];
const Broadphase_makePairsUnique_p2 = [];
new Vec3();

/**
 * Axis aligned uniform grid broadphase.
 * @todo Needs support for more than just planes and spheres.
 */
class GridBroadphase extends Broadphase {
  /**
   * Number of boxes along x
   */

  /**
   * Number of boxes along y
   */

  /**
   * Number of boxes along z
   */

  /**
   * aabbMin
   */

  /**
   * aabbMax
   */

  /**
   * bins
   */

  /**
   * binLengths
   */

  /**
   * @param nx Number of boxes along x.
   * @param ny Number of boxes along y.
   * @param nz Number of boxes along z.
   */
  constructor(aabbMin, aabbMax, nx, ny, nz) {
    if (aabbMin === void 0) {
      aabbMin = new Vec3(100, 100, 100);
    }

    if (aabbMax === void 0) {
      aabbMax = new Vec3(-100, -100, -100);
    }

    if (nx === void 0) {
      nx = 10;
    }

    if (ny === void 0) {
      ny = 10;
    }

    if (nz === void 0) {
      nz = 10;
    }

    super();
    this.nx = nx;
    this.ny = ny;
    this.nz = nz;
    this.aabbMin = aabbMin;
    this.aabbMax = aabbMax;
    const nbins = this.nx * this.ny * this.nz;

    if (nbins <= 0) {
      throw "GridBroadphase: Each dimension's n must be >0";
    }

    this.bins = [];
    this.binLengths = []; // Rather than continually resizing arrays (thrashing the memory), just record length and allow them to grow

    this.bins.length = nbins;
    this.binLengths.length = nbins;

    for (let i = 0; i < nbins; i++) {
      this.bins[i] = [];
      this.binLengths[i] = 0;
    }
  }
  /**
   * Get all the collision pairs in the physics world
   */


  collisionPairs(world, pairs1, pairs2) {
    const N = world.bodies.length;
    const bodies = world.bodies;
    const max = this.aabbMax;
    const min = this.aabbMin;
    const nx = this.nx;
    const ny = this.ny;
    const nz = this.nz;
    const xstep = ny * nz;
    const ystep = nz;
    const zstep = 1;
    const xmax = max.x;
    const ymax = max.y;
    const zmax = max.z;
    const xmin = min.x;
    const ymin = min.y;
    const zmin = min.z;
    const xmult = nx / (xmax - xmin);
    const ymult = ny / (ymax - ymin);
    const zmult = nz / (zmax - zmin);
    const binsizeX = (xmax - xmin) / nx;
    const binsizeY = (ymax - ymin) / ny;
    const binsizeZ = (zmax - zmin) / nz;
    const binRadius = Math.sqrt(binsizeX * binsizeX + binsizeY * binsizeY + binsizeZ * binsizeZ) * 0.5;
    const types = Shape.types;
    const SPHERE = types.SPHERE;
    const PLANE = types.PLANE;
    types.BOX;
    types.COMPOUND;
    types.CONVEXPOLYHEDRON;
    const bins = this.bins;
    const binLengths = this.binLengths;
    const Nbins = this.bins.length; // Reset bins

    for (let i = 0; i !== Nbins; i++) {
      binLengths[i] = 0;
    }

    const ceil = Math.ceil;

    function addBoxToBins(x0, y0, z0, x1, y1, z1, bi) {
      let xoff0 = (x0 - xmin) * xmult | 0;
      let yoff0 = (y0 - ymin) * ymult | 0;
      let zoff0 = (z0 - zmin) * zmult | 0;
      let xoff1 = ceil((x1 - xmin) * xmult);
      let yoff1 = ceil((y1 - ymin) * ymult);
      let zoff1 = ceil((z1 - zmin) * zmult);

      if (xoff0 < 0) {
        xoff0 = 0;
      } else if (xoff0 >= nx) {
        xoff0 = nx - 1;
      }

      if (yoff0 < 0) {
        yoff0 = 0;
      } else if (yoff0 >= ny) {
        yoff0 = ny - 1;
      }

      if (zoff0 < 0) {
        zoff0 = 0;
      } else if (zoff0 >= nz) {
        zoff0 = nz - 1;
      }

      if (xoff1 < 0) {
        xoff1 = 0;
      } else if (xoff1 >= nx) {
        xoff1 = nx - 1;
      }

      if (yoff1 < 0) {
        yoff1 = 0;
      } else if (yoff1 >= ny) {
        yoff1 = ny - 1;
      }

      if (zoff1 < 0) {
        zoff1 = 0;
      } else if (zoff1 >= nz) {
        zoff1 = nz - 1;
      }

      xoff0 *= xstep;
      yoff0 *= ystep;
      zoff0 *= zstep;
      xoff1 *= xstep;
      yoff1 *= ystep;
      zoff1 *= zstep;

      for (let xoff = xoff0; xoff <= xoff1; xoff += xstep) {
        for (let yoff = yoff0; yoff <= yoff1; yoff += ystep) {
          for (let zoff = zoff0; zoff <= zoff1; zoff += zstep) {
            const idx = xoff + yoff + zoff;
            bins[idx][binLengths[idx]++] = bi;
          }
        }
      }
    } // Put all bodies into the bins


    for (let i = 0; i !== N; i++) {
      const bi = bodies[i];
      const si = bi.shapes[0];

      switch (si.type) {
        case SPHERE:
          {
            const shape = si; // Put in bin
            // check if overlap with other bins

            const x = bi.position.x;
            const y = bi.position.y;
            const z = bi.position.z;
            const r = shape.radius;
            addBoxToBins(x - r, y - r, z - r, x + r, y + r, z + r, bi);
            break;
          }

        case PLANE:
          {
            const shape = si;

            if (shape.worldNormalNeedsUpdate) {
              shape.computeWorldNormal(bi.quaternion);
            }

            const planeNormal = shape.worldNormal; //Relative position from origin of plane object to the first bin
            //Incremented as we iterate through the bins

            const xreset = xmin + binsizeX * 0.5 - bi.position.x;
            const yreset = ymin + binsizeY * 0.5 - bi.position.y;
            const zreset = zmin + binsizeZ * 0.5 - bi.position.z;
            const d = GridBroadphase_collisionPairs_d;
            d.set(xreset, yreset, zreset);

            for (let xi = 0, xoff = 0; xi !== nx; xi++, xoff += xstep, d.y = yreset, d.x += binsizeX) {
              for (let yi = 0, yoff = 0; yi !== ny; yi++, yoff += ystep, d.z = zreset, d.y += binsizeY) {
                for (let zi = 0, zoff = 0; zi !== nz; zi++, zoff += zstep, d.z += binsizeZ) {
                  if (d.dot(planeNormal) < binRadius) {
                    const idx = xoff + yoff + zoff;
                    bins[idx][binLengths[idx]++] = bi;
                  }
                }
              }
            }

            break;
          }

        default:
          {
            if (bi.aabbNeedsUpdate) {
              bi.updateAABB();
            }

            addBoxToBins(bi.aabb.lowerBound.x, bi.aabb.lowerBound.y, bi.aabb.lowerBound.z, bi.aabb.upperBound.x, bi.aabb.upperBound.y, bi.aabb.upperBound.z, bi);
            break;
          }
      }
    } // Check each bin


    for (let i = 0; i !== Nbins; i++) {
      const binLength = binLengths[i]; //Skip bins with no potential collisions

      if (binLength > 1) {
        const bin = bins[i]; // Do N^2 broadphase inside

        for (let xi = 0; xi !== binLength; xi++) {
          const bi = bin[xi];

          for (let yi = 0; yi !== xi; yi++) {
            const bj = bin[yi];

            if (this.needBroadphaseCollision(bi, bj)) {
              this.intersectionTest(bi, bj, pairs1, pairs2);
            }
          }
        }
      }
    } //	for (let zi = 0, zoff=0; zi < nz; zi++, zoff+= zstep) {
    //		console.log("layer "+zi);
    //		for (let yi = 0, yoff=0; yi < ny; yi++, yoff += ystep) {
    //			const row = '';
    //			for (let xi = 0, xoff=0; xi < nx; xi++, xoff += xstep) {
    //				const idx = xoff + yoff + zoff;
    //				row += ' ' + binLengths[idx];
    //			}
    //			console.log(row);
    //		}
    //	}


    this.makePairsUnique(pairs1, pairs2);
  }

}
const GridBroadphase_collisionPairs_d = new Vec3();
new Vec3();

/**
 * Naive broadphase implementation, used in lack of better ones.
 *
 * The naive broadphase looks at all possible pairs without restriction, therefore it has complexity N^2 _(which is bad)_
 */
class NaiveBroadphase extends Broadphase {
  /**
   * @todo Remove useless constructor
   */
  constructor() {
    super();
  }
  /**
   * Get all the collision pairs in the physics world
   */


  collisionPairs(world, pairs1, pairs2) {
    const bodies = world.bodies;
    const n = bodies.length;
    let bi;
    let bj; // Naive N^2 ftw!

    for (let i = 0; i !== n; i++) {
      for (let j = 0; j !== i; j++) {
        bi = bodies[i];
        bj = bodies[j];

        if (!this.needBroadphaseCollision(bi, bj)) {
          continue;
        }

        this.intersectionTest(bi, bj, pairs1, pairs2);
      }
    }
  }
  /**
   * Returns all the bodies within an AABB.
   * @param result An array to store resulting bodies in.
   */


  aabbQuery(world, aabb, result) {
    if (result === void 0) {
      result = [];
    }

    for (let i = 0; i < world.bodies.length; i++) {
      const b = world.bodies[i];

      if (b.aabbNeedsUpdate) {
        b.updateAABB();
      } // Ugly hack until Body gets aabb


      if (b.aabb.overlaps(aabb)) {
        result.push(b);
      }
    }

    return result;
  }

}

/**
 * Storage for Ray casting data
 */
class RaycastResult {
  /**
   * rayFromWorld
   */

  /**
   * rayToWorld
   */

  /**
   * hitNormalWorld
   */

  /**
   * hitPointWorld
   */

  /**
   * hasHit
   */

  /**
   * shape
   */

  /**
   * body
   */

  /**
   * The index of the hit triangle, if the hit shape was a trimesh
   */

  /**
   * Distance to the hit. Will be set to -1 if there was no hit
   */

  /**
   * If the ray should stop traversing the bodies
   */
  constructor() {
    this.rayFromWorld = new Vec3();
    this.rayToWorld = new Vec3();
    this.hitNormalWorld = new Vec3();
    this.hitPointWorld = new Vec3();
    this.hasHit = false;
    this.shape = null;
    this.body = null;
    this.hitFaceIndex = -1;
    this.distance = -1;
    this.shouldStop = false;
  }
  /**
   * Reset all result data.
   */


  reset() {
    this.rayFromWorld.setZero();
    this.rayToWorld.setZero();
    this.hitNormalWorld.setZero();
    this.hitPointWorld.setZero();
    this.hasHit = false;
    this.shape = null;
    this.body = null;
    this.hitFaceIndex = -1;
    this.distance = -1;
    this.shouldStop = false;
  }
  /**
   * abort
   */


  abort() {
    this.shouldStop = true;
  }
  /**
   * Set result data.
   */


  set(rayFromWorld, rayToWorld, hitNormalWorld, hitPointWorld, shape, body, distance) {
    this.rayFromWorld.copy(rayFromWorld);
    this.rayToWorld.copy(rayToWorld);
    this.hitNormalWorld.copy(hitNormalWorld);
    this.hitPointWorld.copy(hitPointWorld);
    this.shape = shape;
    this.body = body;
    this.distance = distance;
  }

}

let _Shape$types$SPHERE, _Shape$types$PLANE, _Shape$types$BOX, _Shape$types$CYLINDER, _Shape$types$CONVEXPO, _Shape$types$HEIGHTFI, _Shape$types$TRIMESH;

/**
 * RAY_MODES
 */
const RAY_MODES = {
  /** CLOSEST */
  CLOSEST: 1,

  /** ANY */
  ANY: 2,

  /** ALL */
  ALL: 4
};
/**
 * RayMode
 */

_Shape$types$SPHERE = Shape.types.SPHERE;
_Shape$types$PLANE = Shape.types.PLANE;
_Shape$types$BOX = Shape.types.BOX;
_Shape$types$CYLINDER = Shape.types.CYLINDER;
_Shape$types$CONVEXPO = Shape.types.CONVEXPOLYHEDRON;
_Shape$types$HEIGHTFI = Shape.types.HEIGHTFIELD;
_Shape$types$TRIMESH = Shape.types.TRIMESH;

/**
 * A line in 3D space that intersects bodies and return points.
 */
class Ray {
  /**
   * from
   */

  /**
   * to
   */

  /**
   * direction
   */

  /**
   * The precision of the ray. Used when checking parallelity etc.
   * @default 0.0001
   */

  /**
   * Set to `false` if you don't want the Ray to take `collisionResponse` flags into account on bodies and shapes.
   * @default true
   */

  /**
   * If set to `true`, the ray skips any hits with normal.dot(rayDirection) < 0.
   * @default false
   */

  /**
   * collisionFilterMask
   * @default -1
   */

  /**
   * collisionFilterGroup
   * @default -1
   */

  /**
   * The intersection mode. Should be Ray.ANY, Ray.ALL or Ray.CLOSEST.
   * @default RAY.ANY
   */

  /**
   * Current result object.
   */

  /**
   * Will be set to `true` during intersectWorld() if the ray hit anything.
   */

  /**
   * User-provided result callback. Will be used if mode is Ray.ALL.
   */

  /**
   * CLOSEST
   */

  /**
   * ANY
   */

  /**
   * ALL
   */
  get [_Shape$types$SPHERE]() {
    return this._intersectSphere;
  }

  get [_Shape$types$PLANE]() {
    return this._intersectPlane;
  }

  get [_Shape$types$BOX]() {
    return this._intersectBox;
  }

  get [_Shape$types$CYLINDER]() {
    return this._intersectConvex;
  }

  get [_Shape$types$CONVEXPO]() {
    return this._intersectConvex;
  }

  get [_Shape$types$HEIGHTFI]() {
    return this._intersectHeightfield;
  }

  get [_Shape$types$TRIMESH]() {
    return this._intersectTrimesh;
  }

  constructor(from, to) {
    if (from === void 0) {
      from = new Vec3();
    }

    if (to === void 0) {
      to = new Vec3();
    }

    this.from = from.clone();
    this.to = to.clone();
    this.direction = new Vec3();
    this.precision = 0.0001;
    this.checkCollisionResponse = true;
    this.skipBackfaces = false;
    this.collisionFilterMask = -1;
    this.collisionFilterGroup = -1;
    this.mode = Ray.ANY;
    this.result = new RaycastResult();
    this.hasHit = false;

    this.callback = result => {};
  }
  /**
   * Do itersection against all bodies in the given World.
   * @return True if the ray hit anything, otherwise false.
   */


  intersectWorld(world, options) {
    this.mode = options.mode || Ray.ANY;
    this.result = options.result || new RaycastResult();
    this.skipBackfaces = !!options.skipBackfaces;
    this.collisionFilterMask = typeof options.collisionFilterMask !== 'undefined' ? options.collisionFilterMask : -1;
    this.collisionFilterGroup = typeof options.collisionFilterGroup !== 'undefined' ? options.collisionFilterGroup : -1;
    this.checkCollisionResponse = typeof options.checkCollisionResponse !== 'undefined' ? options.checkCollisionResponse : true;

    if (options.from) {
      this.from.copy(options.from);
    }

    if (options.to) {
      this.to.copy(options.to);
    }

    this.callback = options.callback || (() => {});

    this.hasHit = false;
    this.result.reset();
    this.updateDirection();
    this.getAABB(tmpAABB$1);
    tmpArray.length = 0;
    world.broadphase.aabbQuery(world, tmpAABB$1, tmpArray);
    this.intersectBodies(tmpArray);
    return this.hasHit;
  }
  /**
   * Shoot a ray at a body, get back information about the hit.
   * @deprecated @param result set the result property of the Ray instead.
   */


  intersectBody(body, result) {
    if (result) {
      this.result = result;
      this.updateDirection();
    }

    const checkCollisionResponse = this.checkCollisionResponse;

    if (checkCollisionResponse && !body.collisionResponse) {
      return;
    }

    if ((this.collisionFilterGroup & body.collisionFilterMask) === 0 || (body.collisionFilterGroup & this.collisionFilterMask) === 0) {
      return;
    }

    const xi = intersectBody_xi;
    const qi = intersectBody_qi;

    for (let i = 0, N = body.shapes.length; i < N; i++) {
      const shape = body.shapes[i];

      if (checkCollisionResponse && !shape.collisionResponse) {
        continue; // Skip
      }

      body.quaternion.mult(body.shapeOrientations[i], qi);
      body.quaternion.vmult(body.shapeOffsets[i], xi);
      xi.vadd(body.position, xi);
      this.intersectShape(shape, qi, xi, body);

      if (this.result.shouldStop) {
        break;
      }
    }
  }
  /**
   * Shoot a ray at an array bodies, get back information about the hit.
   * @param bodies An array of Body objects.
   * @deprecated @param result set the result property of the Ray instead.
   *
   */


  intersectBodies(bodies, result) {
    if (result) {
      this.result = result;
      this.updateDirection();
    }

    for (let i = 0, l = bodies.length; !this.result.shouldStop && i < l; i++) {
      this.intersectBody(bodies[i]);
    }
  }
  /**
   * Updates the direction vector.
   */


  updateDirection() {
    this.to.vsub(this.from, this.direction);
    this.direction.normalize();
  }

  intersectShape(shape, quat, position, body) {
    const from = this.from; // Checking boundingSphere

    const distance = distanceFromIntersection(from, this.direction, position);

    if (distance > shape.boundingSphereRadius) {
      return;
    }

    const intersectMethod = this[shape.type];

    if (intersectMethod) {
      intersectMethod.call(this, shape, quat, position, body, shape);
    }
  }

  _intersectBox(box, quat, position, body, reportedShape) {
    return this._intersectConvex(box.convexPolyhedronRepresentation, quat, position, body, reportedShape);
  }

  _intersectPlane(shape, quat, position, body, reportedShape) {
    const from = this.from;
    const to = this.to;
    const direction = this.direction; // Get plane normal

    const worldNormal = new Vec3(0, 0, 1);
    quat.vmult(worldNormal, worldNormal);
    const len = new Vec3();
    from.vsub(position, len);
    const planeToFrom = len.dot(worldNormal);
    to.vsub(position, len);
    const planeToTo = len.dot(worldNormal);

    if (planeToFrom * planeToTo > 0) {
      // "from" and "to" are on the same side of the plane... bail out
      return;
    }

    if (from.distanceTo(to) < planeToFrom) {
      return;
    }

    const n_dot_dir = worldNormal.dot(direction);

    if (Math.abs(n_dot_dir) < this.precision) {
      // No intersection
      return;
    }

    const planePointToFrom = new Vec3();
    const dir_scaled_with_t = new Vec3();
    const hitPointWorld = new Vec3();
    from.vsub(position, planePointToFrom);
    const t = -worldNormal.dot(planePointToFrom) / n_dot_dir;
    direction.scale(t, dir_scaled_with_t);
    from.vadd(dir_scaled_with_t, hitPointWorld);
    this.reportIntersection(worldNormal, hitPointWorld, reportedShape, body, -1);
  }
  /**
   * Get the world AABB of the ray.
   */


  getAABB(aabb) {
    const {
      lowerBound,
      upperBound
    } = aabb;
    const to = this.to;
    const from = this.from;
    lowerBound.x = Math.min(to.x, from.x);
    lowerBound.y = Math.min(to.y, from.y);
    lowerBound.z = Math.min(to.z, from.z);
    upperBound.x = Math.max(to.x, from.x);
    upperBound.y = Math.max(to.y, from.y);
    upperBound.z = Math.max(to.z, from.z);
  }

  _intersectHeightfield(shape, quat, position, body, reportedShape) {
    shape.data;
    shape.elementSize; // Convert the ray to local heightfield coordinates

    const localRay = intersectHeightfield_localRay; //new Ray(this.from, this.to);

    localRay.from.copy(this.from);
    localRay.to.copy(this.to);
    Transform.pointToLocalFrame(position, quat, localRay.from, localRay.from);
    Transform.pointToLocalFrame(position, quat, localRay.to, localRay.to);
    localRay.updateDirection(); // Get the index of the data points to test against

    const index = intersectHeightfield_index;
    let iMinX;
    let iMinY;
    let iMaxX;
    let iMaxY; // Set to max

    iMinX = iMinY = 0;
    iMaxX = iMaxY = shape.data.length - 1;
    const aabb = new AABB();
    localRay.getAABB(aabb);
    shape.getIndexOfPosition(aabb.lowerBound.x, aabb.lowerBound.y, index, true);
    iMinX = Math.max(iMinX, index[0]);
    iMinY = Math.max(iMinY, index[1]);
    shape.getIndexOfPosition(aabb.upperBound.x, aabb.upperBound.y, index, true);
    iMaxX = Math.min(iMaxX, index[0] + 1);
    iMaxY = Math.min(iMaxY, index[1] + 1);

    for (let i = iMinX; i < iMaxX; i++) {
      for (let j = iMinY; j < iMaxY; j++) {
        if (this.result.shouldStop) {
          return;
        }

        shape.getAabbAtIndex(i, j, aabb);

        if (!aabb.overlapsRay(localRay)) {
          continue;
        } // Lower triangle


        shape.getConvexTrianglePillar(i, j, false);
        Transform.pointToWorldFrame(position, quat, shape.pillarOffset, worldPillarOffset);

        this._intersectConvex(shape.pillarConvex, quat, worldPillarOffset, body, reportedShape, intersectConvexOptions);

        if (this.result.shouldStop) {
          return;
        } // Upper triangle


        shape.getConvexTrianglePillar(i, j, true);
        Transform.pointToWorldFrame(position, quat, shape.pillarOffset, worldPillarOffset);

        this._intersectConvex(shape.pillarConvex, quat, worldPillarOffset, body, reportedShape, intersectConvexOptions);
      }
    }
  }

  _intersectSphere(sphere, quat, position, body, reportedShape) {
    const from = this.from;
    const to = this.to;
    const r = sphere.radius;
    const a = (to.x - from.x) ** 2 + (to.y - from.y) ** 2 + (to.z - from.z) ** 2;
    const b = 2 * ((to.x - from.x) * (from.x - position.x) + (to.y - from.y) * (from.y - position.y) + (to.z - from.z) * (from.z - position.z));
    const c = (from.x - position.x) ** 2 + (from.y - position.y) ** 2 + (from.z - position.z) ** 2 - r ** 2;
    const delta = b ** 2 - 4 * a * c;
    const intersectionPoint = Ray_intersectSphere_intersectionPoint;
    const normal = Ray_intersectSphere_normal;

    if (delta < 0) {
      // No intersection
      return;
    } else if (delta === 0) {
      // single intersection point
      from.lerp(to, delta, intersectionPoint);
      intersectionPoint.vsub(position, normal);
      normal.normalize();
      this.reportIntersection(normal, intersectionPoint, reportedShape, body, -1);
    } else {
      const d1 = (-b - Math.sqrt(delta)) / (2 * a);
      const d2 = (-b + Math.sqrt(delta)) / (2 * a);

      if (d1 >= 0 && d1 <= 1) {
        from.lerp(to, d1, intersectionPoint);
        intersectionPoint.vsub(position, normal);
        normal.normalize();
        this.reportIntersection(normal, intersectionPoint, reportedShape, body, -1);
      }

      if (this.result.shouldStop) {
        return;
      }

      if (d2 >= 0 && d2 <= 1) {
        from.lerp(to, d2, intersectionPoint);
        intersectionPoint.vsub(position, normal);
        normal.normalize();
        this.reportIntersection(normal, intersectionPoint, reportedShape, body, -1);
      }
    }
  }

  _intersectConvex(shape, quat, position, body, reportedShape, options) {
    intersectConvex_minDistNormal;
    const normal = intersectConvex_normal;
    const vector = intersectConvex_vector;
    intersectConvex_minDistIntersect;
    const faceList = options && options.faceList || null; // Checking faces

    const faces = shape.faces;
    const vertices = shape.vertices;
    const normals = shape.faceNormals;
    const direction = this.direction;
    const from = this.from;
    const to = this.to;
    const fromToDistance = from.distanceTo(to);
    const Nfaces = faceList ? faceList.length : faces.length;
    const result = this.result;

    for (let j = 0; !result.shouldStop && j < Nfaces; j++) {
      const fi = faceList ? faceList[j] : j;
      const face = faces[fi];
      const faceNormal = normals[fi];
      const q = quat;
      const x = position; // determine if ray intersects the plane of the face
      // note: this works regardless of the direction of the face normal
      // Get plane point in world coordinates...

      vector.copy(vertices[face[0]]);
      q.vmult(vector, vector);
      vector.vadd(x, vector); // ...but make it relative to the ray from. We'll fix this later.

      vector.vsub(from, vector); // Get plane normal

      q.vmult(faceNormal, normal); // If this dot product is negative, we have something interesting

      const dot = direction.dot(normal); // Bail out if ray and plane are parallel

      if (Math.abs(dot) < this.precision) {
        continue;
      } // calc distance to plane


      const scalar = normal.dot(vector) / dot; // if negative distance, then plane is behind ray

      if (scalar < 0) {
        continue;
      } // if (dot < 0) {
      // Intersection point is from + direction * scalar


      direction.scale(scalar, intersectPoint);
      intersectPoint.vadd(from, intersectPoint); // a is the point we compare points b and c with.

      a.copy(vertices[face[0]]);
      q.vmult(a, a);
      x.vadd(a, a);

      for (let i = 1; !result.shouldStop && i < face.length - 1; i++) {
        // Transform 3 vertices to world coords
        b.copy(vertices[face[i]]);
        c.copy(vertices[face[i + 1]]);
        q.vmult(b, b);
        q.vmult(c, c);
        x.vadd(b, b);
        x.vadd(c, c);
        const distance = intersectPoint.distanceTo(from);

        if (!(Ray.pointInTriangle(intersectPoint, a, b, c) || Ray.pointInTriangle(intersectPoint, b, a, c)) || distance > fromToDistance) {
          continue;
        }

        this.reportIntersection(normal, intersectPoint, reportedShape, body, fi);
      } // }

    }
  }
  /**
   * @todo Optimize by transforming the world to local space first.
   * @todo Use Octree lookup
   */


  _intersectTrimesh(mesh, quat, position, body, reportedShape, options) {
    const normal = intersectTrimesh_normal;
    const triangles = intersectTrimesh_triangles;
    const treeTransform = intersectTrimesh_treeTransform;
    const vector = intersectConvex_vector;
    const localDirection = intersectTrimesh_localDirection;
    const localFrom = intersectTrimesh_localFrom;
    const localTo = intersectTrimesh_localTo;
    const worldIntersectPoint = intersectTrimesh_worldIntersectPoint;
    const worldNormal = intersectTrimesh_worldNormal; // Checking faces

    const indices = mesh.indices;
    mesh.vertices; // const normals = mesh.faceNormals

    const from = this.from;
    const to = this.to;
    const direction = this.direction;
    treeTransform.position.copy(position);
    treeTransform.quaternion.copy(quat); // Transform ray to local space!

    Transform.vectorToLocalFrame(position, quat, direction, localDirection);
    Transform.pointToLocalFrame(position, quat, from, localFrom);
    Transform.pointToLocalFrame(position, quat, to, localTo);
    localTo.x *= mesh.scale.x;
    localTo.y *= mesh.scale.y;
    localTo.z *= mesh.scale.z;
    localFrom.x *= mesh.scale.x;
    localFrom.y *= mesh.scale.y;
    localFrom.z *= mesh.scale.z;
    localTo.vsub(localFrom, localDirection);
    localDirection.normalize();
    const fromToDistanceSquared = localFrom.distanceSquared(localTo);
    mesh.tree.rayQuery(this, treeTransform, triangles);

    for (let i = 0, N = triangles.length; !this.result.shouldStop && i !== N; i++) {
      const trianglesIndex = triangles[i];
      mesh.getNormal(trianglesIndex, normal); // determine if ray intersects the plane of the face
      // note: this works regardless of the direction of the face normal
      // Get plane point in world coordinates...

      mesh.getVertex(indices[trianglesIndex * 3], a); // ...but make it relative to the ray from. We'll fix this later.

      a.vsub(localFrom, vector); // If this dot product is negative, we have something interesting

      const dot = localDirection.dot(normal); // Bail out if ray and plane are parallel
      // if (Math.abs( dot ) < this.precision){
      //     continue;
      // }
      // calc distance to plane

      const scalar = normal.dot(vector) / dot; // if negative distance, then plane is behind ray

      if (scalar < 0) {
        continue;
      } // Intersection point is from + direction * scalar


      localDirection.scale(scalar, intersectPoint);
      intersectPoint.vadd(localFrom, intersectPoint); // Get triangle vertices

      mesh.getVertex(indices[trianglesIndex * 3 + 1], b);
      mesh.getVertex(indices[trianglesIndex * 3 + 2], c);
      const squaredDistance = intersectPoint.distanceSquared(localFrom);

      if (!(Ray.pointInTriangle(intersectPoint, b, a, c) || Ray.pointInTriangle(intersectPoint, a, b, c)) || squaredDistance > fromToDistanceSquared) {
        continue;
      } // transform intersectpoint and normal to world


      Transform.vectorToWorldFrame(quat, normal, worldNormal);
      Transform.pointToWorldFrame(position, quat, intersectPoint, worldIntersectPoint);
      this.reportIntersection(worldNormal, worldIntersectPoint, reportedShape, body, trianglesIndex);
    }

    triangles.length = 0;
  }
  /**
   * @return True if the intersections should continue
   */


  reportIntersection(normal, hitPointWorld, shape, body, hitFaceIndex) {
    const from = this.from;
    const to = this.to;
    const distance = from.distanceTo(hitPointWorld);
    const result = this.result; // Skip back faces?

    if (this.skipBackfaces && normal.dot(this.direction) > 0) {
      return;
    }

    result.hitFaceIndex = typeof hitFaceIndex !== 'undefined' ? hitFaceIndex : -1;

    switch (this.mode) {
      case Ray.ALL:
        this.hasHit = true;
        result.set(from, to, normal, hitPointWorld, shape, body, distance);
        result.hasHit = true;
        this.callback(result);
        break;

      case Ray.CLOSEST:
        // Store if closer than current closest
        if (distance < result.distance || !result.hasHit) {
          this.hasHit = true;
          result.hasHit = true;
          result.set(from, to, normal, hitPointWorld, shape, body, distance);
        }

        break;

      case Ray.ANY:
        // Report and stop.
        this.hasHit = true;
        result.hasHit = true;
        result.set(from, to, normal, hitPointWorld, shape, body, distance);
        result.shouldStop = true;
        break;
    }
  }
  /**
   * As per "Barycentric Technique" as named
   * {@link https://www.blackpawn.com/texts/pointinpoly/default.html here} but without the division
   */


  static pointInTriangle(p, a, b, c) {
    c.vsub(a, v0);
    b.vsub(a, v1);
    p.vsub(a, v2);
    const dot00 = v0.dot(v0);
    const dot01 = v0.dot(v1);
    const dot02 = v0.dot(v2);
    const dot11 = v1.dot(v1);
    const dot12 = v1.dot(v2);
    let u;
    let v;
    return (u = dot11 * dot02 - dot01 * dot12) >= 0 && (v = dot00 * dot12 - dot01 * dot02) >= 0 && u + v < dot00 * dot11 - dot01 * dot01;
  }

}
Ray.CLOSEST = RAY_MODES.CLOSEST;
Ray.ANY = RAY_MODES.ANY;
Ray.ALL = RAY_MODES.ALL;
const tmpAABB$1 = new AABB();
const tmpArray = [];
const v1 = new Vec3();
const v2 = new Vec3();
const intersectBody_xi = new Vec3();
const intersectBody_qi = new Quaternion();
const intersectPoint = new Vec3();
const a = new Vec3();
const b = new Vec3();
const c = new Vec3();
new Vec3();
new RaycastResult();
const intersectConvexOptions = {
  faceList: [0]
};
const worldPillarOffset = new Vec3();
const intersectHeightfield_localRay = new Ray();
const intersectHeightfield_index = [];
const Ray_intersectSphere_intersectionPoint = new Vec3();
const Ray_intersectSphere_normal = new Vec3();
const intersectConvex_normal = new Vec3();
const intersectConvex_minDistNormal = new Vec3();
const intersectConvex_minDistIntersect = new Vec3();
const intersectConvex_vector = new Vec3();
const intersectTrimesh_normal = new Vec3();
const intersectTrimesh_localDirection = new Vec3();
const intersectTrimesh_localFrom = new Vec3();
const intersectTrimesh_localTo = new Vec3();
const intersectTrimesh_worldNormal = new Vec3();
const intersectTrimesh_worldIntersectPoint = new Vec3();
new AABB();
const intersectTrimesh_triangles = [];
const intersectTrimesh_treeTransform = new Transform();
const v0 = new Vec3();
const intersect = new Vec3();

function distanceFromIntersection(from, direction, position) {
  // v0 is vector from from to position
  position.vsub(from, v0);
  const dot = v0.dot(direction); // intersect = direction*dot + from

  direction.scale(dot, intersect);
  intersect.vadd(from, intersect);
  const distance = position.distanceTo(intersect);
  return distance;
}

/**
 * Sweep and prune broadphase along one axis.
 */
class SAPBroadphase extends Broadphase {
  /**
   * List of bodies currently in the broadphase.
   */

  /**
   * The world to search in.
   */

  /**
   * Axis to sort the bodies along.
   * Set to 0 for x axis, and 1 for y axis.
   * For best performance, pick the axis where bodies are most distributed.
   */

  /**
   * Check if the bounds of two bodies overlap, along the given SAP axis.
   */
  static checkBounds(bi, bj, axisIndex) {
    let biPos;
    let bjPos;

    if (axisIndex === 0) {
      biPos = bi.position.x;
      bjPos = bj.position.x;
    } else if (axisIndex === 1) {
      biPos = bi.position.y;
      bjPos = bj.position.y;
    } else if (axisIndex === 2) {
      biPos = bi.position.z;
      bjPos = bj.position.z;
    }

    const ri = bi.boundingRadius,
          rj = bj.boundingRadius,
          boundA2 = biPos + ri,
          boundB1 = bjPos - rj;
    return boundB1 < boundA2;
  } // Note: these are identical, save for x/y/z lowerbound

  /**
   * insertionSortX
   */


  static insertionSortX(a) {
    for (let i = 1, l = a.length; i < l; i++) {
      const v = a[i];
      let j;

      for (j = i - 1; j >= 0; j--) {
        if (a[j].aabb.lowerBound.x <= v.aabb.lowerBound.x) {
          break;
        }

        a[j + 1] = a[j];
      }

      a[j + 1] = v;
    }

    return a;
  }
  /**
   * insertionSortY
   */


  static insertionSortY(a) {
    for (let i = 1, l = a.length; i < l; i++) {
      const v = a[i];
      let j;

      for (j = i - 1; j >= 0; j--) {
        if (a[j].aabb.lowerBound.y <= v.aabb.lowerBound.y) {
          break;
        }

        a[j + 1] = a[j];
      }

      a[j + 1] = v;
    }

    return a;
  }
  /**
   * insertionSortZ
   */


  static insertionSortZ(a) {
    for (let i = 1, l = a.length; i < l; i++) {
      const v = a[i];
      let j;

      for (j = i - 1; j >= 0; j--) {
        if (a[j].aabb.lowerBound.z <= v.aabb.lowerBound.z) {
          break;
        }

        a[j + 1] = a[j];
      }

      a[j + 1] = v;
    }

    return a;
  }

  constructor(world) {
    super();
    this.axisList = [];
    this.world = null;
    this.axisIndex = 0;
    const axisList = this.axisList;

    this._addBodyHandler = event => {
      axisList.push(event.body);
    };

    this._removeBodyHandler = event => {
      const idx = axisList.indexOf(event.body);

      if (idx !== -1) {
        axisList.splice(idx, 1);
      }
    };

    if (world) {
      this.setWorld(world);
    }
  }
  /**
   * Change the world
   */


  setWorld(world) {
    // Clear the old axis array
    this.axisList.length = 0; // Add all bodies from the new world

    for (let i = 0; i < world.bodies.length; i++) {
      this.axisList.push(world.bodies[i]);
    } // Remove old handlers, if any


    world.removeEventListener('addBody', this._addBodyHandler);
    world.removeEventListener('removeBody', this._removeBodyHandler); // Add handlers to update the list of bodies.

    world.addEventListener('addBody', this._addBodyHandler);
    world.addEventListener('removeBody', this._removeBodyHandler);
    this.world = world;
    this.dirty = true;
  }
  /**
   * Collect all collision pairs
   */


  collisionPairs(world, p1, p2) {
    const bodies = this.axisList;
    const N = bodies.length;
    const axisIndex = this.axisIndex;
    let i;
    let j;

    if (this.dirty) {
      this.sortList();
      this.dirty = false;
    } // Look through the list


    for (i = 0; i !== N; i++) {
      const bi = bodies[i];

      for (j = i + 1; j < N; j++) {
        const bj = bodies[j];

        if (!this.needBroadphaseCollision(bi, bj)) {
          continue;
        }

        if (!SAPBroadphase.checkBounds(bi, bj, axisIndex)) {
          break;
        }

        this.intersectionTest(bi, bj, p1, p2);
      }
    }
  }

  sortList() {
    const axisList = this.axisList;
    const axisIndex = this.axisIndex;
    const N = axisList.length; // Update AABBs

    for (let i = 0; i !== N; i++) {
      const bi = axisList[i];

      if (bi.aabbNeedsUpdate) {
        bi.updateAABB();
      }
    } // Sort the list


    if (axisIndex === 0) {
      SAPBroadphase.insertionSortX(axisList);
    } else if (axisIndex === 1) {
      SAPBroadphase.insertionSortY(axisList);
    } else if (axisIndex === 2) {
      SAPBroadphase.insertionSortZ(axisList);
    }
  }
  /**
   * Computes the variance of the body positions and estimates the best axis to use.
   * Will automatically set property `axisIndex`.
   */


  autoDetectAxis() {
    let sumX = 0;
    let sumX2 = 0;
    let sumY = 0;
    let sumY2 = 0;
    let sumZ = 0;
    let sumZ2 = 0;
    const bodies = this.axisList;
    const N = bodies.length;
    const invN = 1 / N;

    for (let i = 0; i !== N; i++) {
      const b = bodies[i];
      const centerX = b.position.x;
      sumX += centerX;
      sumX2 += centerX * centerX;
      const centerY = b.position.y;
      sumY += centerY;
      sumY2 += centerY * centerY;
      const centerZ = b.position.z;
      sumZ += centerZ;
      sumZ2 += centerZ * centerZ;
    }

    const varianceX = sumX2 - sumX * sumX * invN;
    const varianceY = sumY2 - sumY * sumY * invN;
    const varianceZ = sumZ2 - sumZ * sumZ * invN;

    if (varianceX > varianceY) {
      if (varianceX > varianceZ) {
        this.axisIndex = 0;
      } else {
        this.axisIndex = 2;
      }
    } else if (varianceY > varianceZ) {
      this.axisIndex = 1;
    } else {
      this.axisIndex = 2;
    }
  }
  /**
   * Returns all the bodies within an AABB.
   * @param result An array to store resulting bodies in.
   */


  aabbQuery(world, aabb, result) {
    if (result === void 0) {
      result = [];
    }

    if (this.dirty) {
      this.sortList();
      this.dirty = false;
    }

    const axisIndex = this.axisIndex;
    let axis = 'x';

    if (axisIndex === 1) {
      axis = 'y';
    }

    if (axisIndex === 2) {
      axis = 'z';
    }

    const axisList = this.axisList;
    aabb.lowerBound[axis];
    aabb.upperBound[axis];

    for (let i = 0; i < axisList.length; i++) {
      const b = axisList[i];

      if (b.aabbNeedsUpdate) {
        b.updateAABB();
      }

      if (b.aabb.overlaps(aabb)) {
        result.push(b);
      }
    }

    return result;
  }

}

class Utils {
  /**
   * Extend an options object with default values.
   * @param options The options object. May be falsy: in this case, a new object is created and returned.
   * @param defaults An object containing default values.
   * @return The modified options object.
   */
  static defaults(options, defaults) {
    if (options === void 0) {
      options = {};
    }

    for (let key in defaults) {
      if (!(key in options)) {
        options[key] = defaults[key];
      }
    }

    return options;
  }

}

/**
 * Constraint base class
 */
class Constraint {
  /**
   * Equations to be solved in this constraint.
   */

  /**
   * Body A.
   */

  /**
   * Body B.
   */

  /**
   * Set to false if you don't want the bodies to collide when they are connected.
   */
  constructor(bodyA, bodyB, options) {
    if (options === void 0) {
      options = {};
    }

    options = Utils.defaults(options, {
      collideConnected: true,
      wakeUpBodies: true
    });
    this.equations = [];
    this.bodyA = bodyA;
    this.bodyB = bodyB;
    this.id = Constraint.idCounter++;
    this.collideConnected = options.collideConnected;

    if (options.wakeUpBodies) {
      if (bodyA) {
        bodyA.wakeUp();
      }

      if (bodyB) {
        bodyB.wakeUp();
      }
    }
  }
  /**
   * Update all the equations with data.
   */


  update() {
    throw new Error('method update() not implmemented in this Constraint subclass!');
  }
  /**
   * Enables all equations in the constraint.
   */


  enable() {
    const eqs = this.equations;

    for (let i = 0; i < eqs.length; i++) {
      eqs[i].enabled = true;
    }
  }
  /**
   * Disables all equations in the constraint.
   */


  disable() {
    const eqs = this.equations;

    for (let i = 0; i < eqs.length; i++) {
      eqs[i].enabled = false;
    }
  }

}
Constraint.idCounter = 0;

/**
 * An element containing 6 entries, 3 spatial and 3 rotational degrees of freedom.
 */

class JacobianElement {
  /**
   * spatial
   */

  /**
   * rotational
   */
  constructor() {
    this.spatial = new Vec3();
    this.rotational = new Vec3();
  }
  /**
   * Multiply with other JacobianElement
   */


  multiplyElement(element) {
    return element.spatial.dot(this.spatial) + element.rotational.dot(this.rotational);
  }
  /**
   * Multiply with two vectors
   */


  multiplyVectors(spatial, rotational) {
    return spatial.dot(this.spatial) + rotational.dot(this.rotational);
  }

}

/**
 * Equation base class.
 *
 * `a`, `b` and `eps` are {@link https://www8.cs.umu.se/kurser/5DV058/VT15/lectures/SPOOKlabnotes.pdf SPOOK} parameters that default to `0.0`. See {@link https://github.com/schteppe/cannon.js/issues/238#issuecomment-147172327 this exchange} for more details on Cannon's physics implementation.
 */
class Equation {
  /**
   * Minimum (read: negative max) force to be applied by the constraint.
   */

  /**
   * Maximum (read: positive max) force to be applied by the constraint.
   */

  /**
   * SPOOK parameter
   */

  /**
   * SPOOK parameter
   */

  /**
   * SPOOK parameter
   */

  /**
   * A number, proportional to the force added to the bodies.
   */
  constructor(bi, bj, minForce, maxForce) {
    if (minForce === void 0) {
      minForce = -1e6;
    }

    if (maxForce === void 0) {
      maxForce = 1e6;
    }

    this.id = Equation.idCounter++;
    this.minForce = minForce;
    this.maxForce = maxForce;
    this.bi = bi;
    this.bj = bj;
    this.a = 0.0; // SPOOK parameter

    this.b = 0.0; // SPOOK parameter

    this.eps = 0.0; // SPOOK parameter

    this.jacobianElementA = new JacobianElement();
    this.jacobianElementB = new JacobianElement();
    this.enabled = true;
    this.multiplier = 0;
    this.setSpookParams(1e7, 4, 1 / 60); // Set typical spook params
  }
  /**
   * Recalculates a, b, and eps.
   *
   * The Equation constructor sets typical SPOOK parameters as such:
   * * `stiffness` = 1e7
   * * `relaxation` = 4
   * * `timeStep`= 1 / 60, _note the hardcoded refresh rate._
   */


  setSpookParams(stiffness, relaxation, timeStep) {
    const d = relaxation;
    const k = stiffness;
    const h = timeStep;
    this.a = 4.0 / (h * (1 + 4 * d));
    this.b = 4.0 * d / (1 + 4 * d);
    this.eps = 4.0 / (h * h * k * (1 + 4 * d));
  }
  /**
   * Computes the right hand side of the SPOOK equation
   */


  computeB(a, b, h) {
    const GW = this.computeGW();
    const Gq = this.computeGq();
    const GiMf = this.computeGiMf();
    return -Gq * a - GW * b - GiMf * h;
  }
  /**
   * Computes G*q, where q are the generalized body coordinates
   */


  computeGq() {
    const GA = this.jacobianElementA;
    const GB = this.jacobianElementB;
    const bi = this.bi;
    const bj = this.bj;
    const xi = bi.position;
    const xj = bj.position;
    return GA.spatial.dot(xi) + GB.spatial.dot(xj);
  }
  /**
   * Computes G*W, where W are the body velocities
   */


  computeGW() {
    const GA = this.jacobianElementA;
    const GB = this.jacobianElementB;
    const bi = this.bi;
    const bj = this.bj;
    const vi = bi.velocity;
    const vj = bj.velocity;
    const wi = bi.angularVelocity;
    const wj = bj.angularVelocity;
    return GA.multiplyVectors(vi, wi) + GB.multiplyVectors(vj, wj);
  }
  /**
   * Computes G*Wlambda, where W are the body velocities
   */


  computeGWlambda() {
    const GA = this.jacobianElementA;
    const GB = this.jacobianElementB;
    const bi = this.bi;
    const bj = this.bj;
    const vi = bi.vlambda;
    const vj = bj.vlambda;
    const wi = bi.wlambda;
    const wj = bj.wlambda;
    return GA.multiplyVectors(vi, wi) + GB.multiplyVectors(vj, wj);
  }
  /**
   * Computes G*inv(M)*f, where M is the mass matrix with diagonal blocks for each body, and f are the forces on the bodies.
   */


  computeGiMf() {
    const GA = this.jacobianElementA;
    const GB = this.jacobianElementB;
    const bi = this.bi;
    const bj = this.bj;
    const fi = bi.force;
    const ti = bi.torque;
    const fj = bj.force;
    const tj = bj.torque;
    const invMassi = bi.invMassSolve;
    const invMassj = bj.invMassSolve;
    fi.scale(invMassi, iMfi);
    fj.scale(invMassj, iMfj);
    bi.invInertiaWorldSolve.vmult(ti, invIi_vmult_taui);
    bj.invInertiaWorldSolve.vmult(tj, invIj_vmult_tauj);
    return GA.multiplyVectors(iMfi, invIi_vmult_taui) + GB.multiplyVectors(iMfj, invIj_vmult_tauj);
  }
  /**
   * Computes G*inv(M)*G'
   */


  computeGiMGt() {
    const GA = this.jacobianElementA;
    const GB = this.jacobianElementB;
    const bi = this.bi;
    const bj = this.bj;
    const invMassi = bi.invMassSolve;
    const invMassj = bj.invMassSolve;
    const invIi = bi.invInertiaWorldSolve;
    const invIj = bj.invInertiaWorldSolve;
    let result = invMassi + invMassj;
    invIi.vmult(GA.rotational, tmp);
    result += tmp.dot(GA.rotational);
    invIj.vmult(GB.rotational, tmp);
    result += tmp.dot(GB.rotational);
    return result;
  }
  /**
   * Add constraint velocity to the bodies.
   */


  addToWlambda(deltalambda) {
    const GA = this.jacobianElementA;
    const GB = this.jacobianElementB;
    const bi = this.bi;
    const bj = this.bj;
    const temp = addToWlambda_temp; // Add to linear velocity
    // v_lambda += inv(M) * delta_lamba * G

    bi.vlambda.addScaledVector(bi.invMassSolve * deltalambda, GA.spatial, bi.vlambda);
    bj.vlambda.addScaledVector(bj.invMassSolve * deltalambda, GB.spatial, bj.vlambda); // Add to angular velocity

    bi.invInertiaWorldSolve.vmult(GA.rotational, temp);
    bi.wlambda.addScaledVector(deltalambda, temp, bi.wlambda);
    bj.invInertiaWorldSolve.vmult(GB.rotational, temp);
    bj.wlambda.addScaledVector(deltalambda, temp, bj.wlambda);
  }
  /**
   * Compute the denominator part of the SPOOK equation: C = G*inv(M)*G' + eps
   */


  computeC() {
    return this.computeGiMGt() + this.eps;
  }

}
Equation.idCounter = 0;
const iMfi = new Vec3();
const iMfj = new Vec3();
const invIi_vmult_taui = new Vec3();
const invIj_vmult_tauj = new Vec3();
const tmp = new Vec3();
const addToWlambda_temp = new Vec3();

/**
 * Contact/non-penetration constraint equation
 */
class ContactEquation extends Equation {
  /**
   * "bounciness": u1 = -e*u0
   */

  /**
   * World-oriented vector that goes from the center of bi to the contact point.
   */

  /**
   * World-oriented vector that starts in body j position and goes to the contact point.
   */

  /**
   * Contact normal, pointing out of body i.
   */
  constructor(bodyA, bodyB, maxForce) {
    if (maxForce === void 0) {
      maxForce = 1e6;
    }

    super(bodyA, bodyB, 0, maxForce);
    this.restitution = 0.0;
    this.ri = new Vec3();
    this.rj = new Vec3();
    this.ni = new Vec3();
  }

  computeB(h) {
    const a = this.a;
    const b = this.b;
    const bi = this.bi;
    const bj = this.bj;
    const ri = this.ri;
    const rj = this.rj;
    const rixn = ContactEquation_computeB_temp1;
    const rjxn = ContactEquation_computeB_temp2;
    const vi = bi.velocity;
    const wi = bi.angularVelocity;
    bi.force;
    bi.torque;
    const vj = bj.velocity;
    const wj = bj.angularVelocity;
    bj.force;
    bj.torque;
    const penetrationVec = ContactEquation_computeB_temp3;
    const GA = this.jacobianElementA;
    const GB = this.jacobianElementB;
    const n = this.ni; // Caluclate cross products

    ri.cross(n, rixn);
    rj.cross(n, rjxn); // g = xj+rj -(xi+ri)
    // G = [ -ni  -rixn  ni  rjxn ]

    n.negate(GA.spatial);
    rixn.negate(GA.rotational);
    GB.spatial.copy(n);
    GB.rotational.copy(rjxn); // Calculate the penetration vector

    penetrationVec.copy(bj.position);
    penetrationVec.vadd(rj, penetrationVec);
    penetrationVec.vsub(bi.position, penetrationVec);
    penetrationVec.vsub(ri, penetrationVec);
    const g = n.dot(penetrationVec); // Compute iteration

    const ePlusOne = this.restitution + 1;
    const GW = ePlusOne * vj.dot(n) - ePlusOne * vi.dot(n) + wj.dot(rjxn) - wi.dot(rixn);
    const GiMf = this.computeGiMf();
    const B = -g * a - GW * b - h * GiMf;
    return B;
  }
  /**
   * Get the current relative velocity in the contact point.
   */


  getImpactVelocityAlongNormal() {
    const vi = ContactEquation_getImpactVelocityAlongNormal_vi;
    const vj = ContactEquation_getImpactVelocityAlongNormal_vj;
    const xi = ContactEquation_getImpactVelocityAlongNormal_xi;
    const xj = ContactEquation_getImpactVelocityAlongNormal_xj;
    const relVel = ContactEquation_getImpactVelocityAlongNormal_relVel;
    this.bi.position.vadd(this.ri, xi);
    this.bj.position.vadd(this.rj, xj);
    this.bi.getVelocityAtWorldPoint(xi, vi);
    this.bj.getVelocityAtWorldPoint(xj, vj);
    vi.vsub(vj, relVel);
    return this.ni.dot(relVel);
  }

}
const ContactEquation_computeB_temp1 = new Vec3(); // Temp vectors

const ContactEquation_computeB_temp2 = new Vec3();
const ContactEquation_computeB_temp3 = new Vec3();
const ContactEquation_getImpactVelocityAlongNormal_vi = new Vec3();
const ContactEquation_getImpactVelocityAlongNormal_vj = new Vec3();
const ContactEquation_getImpactVelocityAlongNormal_xi = new Vec3();
const ContactEquation_getImpactVelocityAlongNormal_xj = new Vec3();
const ContactEquation_getImpactVelocityAlongNormal_relVel = new Vec3();

/**
 * Connects two bodies at given offset points.
 * @example
 *     const bodyA = new Body({ mass: 1 })
 *     const bodyB = new Body({ mass: 1 })
 *     bodyA.position.set(-1, 0, 0)
 *     bodyB.position.set(1, 0, 0)
 *     bodyA.addShape(shapeA)
 *     bodyB.addShape(shapeB)
 *     world.addBody(bodyA)
 *     world.addBody(bodyB)
 *     const localPivotA = new Vec3(1, 0, 0)
 *     const localPivotB = new Vec3(-1, 0, 0)
 *     const constraint = new PointToPointConstraint(bodyA, localPivotA, bodyB, localPivotB)
 *     world.addConstraint(constraint)
 */
class PointToPointConstraint extends Constraint {
  /**
   * Pivot, defined locally in bodyA.
   */

  /**
   * Pivot, defined locally in bodyB.
   */

  /**
   * @param pivotA The point relative to the center of mass of bodyA which bodyA is constrained to.
   * @param bodyB Body that will be constrained in a similar way to the same point as bodyA. We will therefore get a link between bodyA and bodyB. If not specified, bodyA will be constrained to a static point.
   * @param pivotB The point relative to the center of mass of bodyB which bodyB is constrained to.
   * @param maxForce The maximum force that should be applied to constrain the bodies.
   */
  constructor(bodyA, pivotA, bodyB, pivotB, maxForce) {
    if (pivotA === void 0) {
      pivotA = new Vec3();
    }

    if (pivotB === void 0) {
      pivotB = new Vec3();
    }

    if (maxForce === void 0) {
      maxForce = 1e6;
    }

    super(bodyA, bodyB);
    this.pivotA = pivotA.clone();
    this.pivotB = pivotB.clone();
    const x = this.equationX = new ContactEquation(bodyA, bodyB);
    const y = this.equationY = new ContactEquation(bodyA, bodyB);
    const z = this.equationZ = new ContactEquation(bodyA, bodyB); // Equations to be fed to the solver

    this.equations.push(x, y, z); // Make the equations bidirectional

    x.minForce = y.minForce = z.minForce = -maxForce;
    x.maxForce = y.maxForce = z.maxForce = maxForce;
    x.ni.set(1, 0, 0);
    y.ni.set(0, 1, 0);
    z.ni.set(0, 0, 1);
  }

  update() {
    const bodyA = this.bodyA;
    const bodyB = this.bodyB;
    const x = this.equationX;
    const y = this.equationY;
    const z = this.equationZ; // Rotate the pivots to world space

    bodyA.quaternion.vmult(this.pivotA, x.ri);
    bodyB.quaternion.vmult(this.pivotB, x.rj);
    y.ri.copy(x.ri);
    y.rj.copy(x.rj);
    z.ri.copy(x.ri);
    z.rj.copy(x.rj);
  }

}

/**
 * Cone equation. Works to keep the given body world vectors aligned, or tilted within a given angle from each other.
 */
class ConeEquation extends Equation {
  /**
   * Local axis in A
   */

  /**
   * Local axis in B
   */

  /**
   * The "cone angle" to keep
   */
  constructor(bodyA, bodyB, options) {
    if (options === void 0) {
      options = {};
    }

    const maxForce = typeof options.maxForce !== 'undefined' ? options.maxForce : 1e6;
    super(bodyA, bodyB, -maxForce, maxForce);
    this.axisA = options.axisA ? options.axisA.clone() : new Vec3(1, 0, 0);
    this.axisB = options.axisB ? options.axisB.clone() : new Vec3(0, 1, 0);
    this.angle = typeof options.angle !== 'undefined' ? options.angle : 0;
  }

  computeB(h) {
    const a = this.a;
    const b = this.b;
    const ni = this.axisA;
    const nj = this.axisB;
    const nixnj = tmpVec1$2;
    const njxni = tmpVec2$2;
    const GA = this.jacobianElementA;
    const GB = this.jacobianElementB; // Caluclate cross products

    ni.cross(nj, nixnj);
    nj.cross(ni, njxni); // The angle between two vector is:
    // cos(theta) = a * b / (length(a) * length(b) = { len(a) = len(b) = 1 } = a * b
    // g = a * b
    // gdot = (b x a) * wi + (a x b) * wj
    // G = [0 bxa 0 axb]
    // W = [vi wi vj wj]

    GA.rotational.copy(njxni);
    GB.rotational.copy(nixnj);
    const g = Math.cos(this.angle) - ni.dot(nj);
    const GW = this.computeGW();
    const GiMf = this.computeGiMf();
    const B = -g * a - GW * b - h * GiMf;
    return B;
  }

}
const tmpVec1$2 = new Vec3();
const tmpVec2$2 = new Vec3();

/**
 * Rotational constraint. Works to keep the local vectors orthogonal to each other in world space.
 */
class RotationalEquation extends Equation {
  /**
   * World oriented rotational axis.
   */

  /**
   * World oriented rotational axis.
   */

  /**
   * maxAngle
   */
  constructor(bodyA, bodyB, options) {
    if (options === void 0) {
      options = {};
    }

    const maxForce = typeof options.maxForce !== 'undefined' ? options.maxForce : 1e6;
    super(bodyA, bodyB, -maxForce, maxForce);
    this.axisA = options.axisA ? options.axisA.clone() : new Vec3(1, 0, 0);
    this.axisB = options.axisB ? options.axisB.clone() : new Vec3(0, 1, 0);
    this.maxAngle = Math.PI / 2;
  }

  computeB(h) {
    const a = this.a;
    const b = this.b;
    const ni = this.axisA;
    const nj = this.axisB;
    const nixnj = tmpVec1$1;
    const njxni = tmpVec2$1;
    const GA = this.jacobianElementA;
    const GB = this.jacobianElementB; // Caluclate cross products

    ni.cross(nj, nixnj);
    nj.cross(ni, njxni); // g = ni * nj
    // gdot = (nj x ni) * wi + (ni x nj) * wj
    // G = [0 njxni 0 nixnj]
    // W = [vi wi vj wj]

    GA.rotational.copy(njxni);
    GB.rotational.copy(nixnj);
    const g = Math.cos(this.maxAngle) - ni.dot(nj);
    const GW = this.computeGW();
    const GiMf = this.computeGiMf();
    const B = -g * a - GW * b - h * GiMf;
    return B;
  }

}
const tmpVec1$1 = new Vec3();
const tmpVec2$1 = new Vec3();

/**
 * A Cone Twist constraint, useful for ragdolls.
 */
class ConeTwistConstraint extends PointToPointConstraint {
  /**
   * The axis direction for the constraint of the body A.
   */

  /**
   * The axis direction for the constraint of the body B.
   */

  /**
   * The aperture angle of the cone.
   */

  /**
   * The twist angle of the joint.
   */
  constructor(bodyA, bodyB, options) {
    if (options === void 0) {
      options = {};
    }

    const maxForce = typeof options.maxForce !== 'undefined' ? options.maxForce : 1e6; // Set pivot point in between

    const pivotA = options.pivotA ? options.pivotA.clone() : new Vec3();
    const pivotB = options.pivotB ? options.pivotB.clone() : new Vec3();
    super(bodyA, pivotA, bodyB, pivotB, maxForce);
    this.axisA = options.axisA ? options.axisA.clone() : new Vec3();
    this.axisB = options.axisB ? options.axisB.clone() : new Vec3();
    this.collideConnected = !!options.collideConnected;
    this.angle = typeof options.angle !== 'undefined' ? options.angle : 0;
    const c = this.coneEquation = new ConeEquation(bodyA, bodyB, options);
    const t = this.twistEquation = new RotationalEquation(bodyA, bodyB, options);
    this.twistAngle = typeof options.twistAngle !== 'undefined' ? options.twistAngle : 0; // Make the cone equation push the bodies toward the cone axis, not outward

    c.maxForce = 0;
    c.minForce = -maxForce; // Make the twist equation add torque toward the initial position

    t.maxForce = 0;
    t.minForce = -maxForce;
    this.equations.push(c, t);
  }

  update() {
    const bodyA = this.bodyA;
    const bodyB = this.bodyB;
    const cone = this.coneEquation;
    const twist = this.twistEquation;
    super.update(); // Update the axes to the cone constraint

    bodyA.vectorToWorldFrame(this.axisA, cone.axisA);
    bodyB.vectorToWorldFrame(this.axisB, cone.axisB); // Update the world axes in the twist constraint

    this.axisA.tangents(twist.axisA, twist.axisA);
    bodyA.vectorToWorldFrame(twist.axisA, twist.axisA);
    this.axisB.tangents(twist.axisB, twist.axisB);
    bodyB.vectorToWorldFrame(twist.axisB, twist.axisB);
    cone.angle = this.angle;
    twist.maxAngle = this.twistAngle;
  }

}
new Vec3();
new Vec3();

/**
 * Constrains two bodies to be at a constant distance from each others center of mass.
 */
class DistanceConstraint extends Constraint {
  /**
   * The distance to keep. If undefined, it will be set to the current distance between bodyA and bodyB
   */

  /**
   * @param distance The distance to keep. If undefined, it will be set to the current distance between bodyA and bodyB.
   * @param maxForce The maximum force that should be applied to constrain the bodies.
   */
  constructor(bodyA, bodyB, distance, maxForce) {
    if (maxForce === void 0) {
      maxForce = 1e6;
    }

    super(bodyA, bodyB);

    if (typeof distance === 'undefined') {
      distance = bodyA.position.distanceTo(bodyB.position);
    }

    this.distance = distance;
    const eq = this.distanceEquation = new ContactEquation(bodyA, bodyB);
    this.equations.push(eq); // Make it bidirectional

    eq.minForce = -maxForce;
    eq.maxForce = maxForce;
  }
  /**
   * update
   */


  update() {
    const bodyA = this.bodyA;
    const bodyB = this.bodyB;
    const eq = this.distanceEquation;
    const halfDist = this.distance * 0.5;
    const normal = eq.ni;
    bodyB.position.vsub(bodyA.position, normal);
    normal.normalize();
    normal.scale(halfDist, eq.ri);
    normal.scale(-halfDist, eq.rj);
  }

}

/**
 * Lock constraint. Will remove all degrees of freedom between the bodies.
 */
class LockConstraint extends PointToPointConstraint {
  constructor(bodyA, bodyB, options) {
    if (options === void 0) {
      options = {};
    }

    const maxForce = typeof options.maxForce !== 'undefined' ? options.maxForce : 1e6; // Set pivot point in between

    const pivotA = new Vec3();
    const pivotB = new Vec3();
    const halfWay = new Vec3();
    bodyA.position.vadd(bodyB.position, halfWay);
    halfWay.scale(0.5, halfWay);
    bodyB.pointToLocalFrame(halfWay, pivotB);
    bodyA.pointToLocalFrame(halfWay, pivotA); // The point-to-point constraint will keep a point shared between the bodies

    super(bodyA, pivotA, bodyB, pivotB, maxForce); // Store initial rotation of the bodies as unit vectors in the local body spaces

    this.xA = bodyA.vectorToLocalFrame(Vec3.UNIT_X);
    this.xB = bodyB.vectorToLocalFrame(Vec3.UNIT_X);
    this.yA = bodyA.vectorToLocalFrame(Vec3.UNIT_Y);
    this.yB = bodyB.vectorToLocalFrame(Vec3.UNIT_Y);
    this.zA = bodyA.vectorToLocalFrame(Vec3.UNIT_Z);
    this.zB = bodyB.vectorToLocalFrame(Vec3.UNIT_Z); // ...and the following rotational equations will keep all rotational DOF's in place

    const r1 = this.rotationalEquation1 = new RotationalEquation(bodyA, bodyB, options);
    const r2 = this.rotationalEquation2 = new RotationalEquation(bodyA, bodyB, options);
    const r3 = this.rotationalEquation3 = new RotationalEquation(bodyA, bodyB, options);
    this.equations.push(r1, r2, r3);
  }
  /**
   * update
   */


  update() {
    const bodyA = this.bodyA;
    const bodyB = this.bodyB;
    this.motorEquation;
    const r1 = this.rotationalEquation1;
    const r2 = this.rotationalEquation2;
    const r3 = this.rotationalEquation3;
    LockConstraint_update_tmpVec1;
    LockConstraint_update_tmpVec2;
    super.update(); // These vector pairs must be orthogonal

    bodyA.vectorToWorldFrame(this.xA, r1.axisA);
    bodyB.vectorToWorldFrame(this.yB, r1.axisB);
    bodyA.vectorToWorldFrame(this.yA, r2.axisA);
    bodyB.vectorToWorldFrame(this.zB, r2.axisB);
    bodyA.vectorToWorldFrame(this.zA, r3.axisA);
    bodyB.vectorToWorldFrame(this.xB, r3.axisB);
  }

}
const LockConstraint_update_tmpVec1 = new Vec3();
const LockConstraint_update_tmpVec2 = new Vec3();

/**
 * Rotational motor constraint. Tries to keep the relative angular velocity of the bodies to a given value.
 */
class RotationalMotorEquation extends Equation {
  /**
   * World oriented rotational axis.
   */

  /**
   * World oriented rotational axis.
   */

  /**
   * Motor velocity.
   */
  constructor(bodyA, bodyB, maxForce) {
    if (maxForce === void 0) {
      maxForce = 1e6;
    }

    super(bodyA, bodyB, -maxForce, maxForce);
    this.axisA = new Vec3();
    this.axisB = new Vec3();
    this.targetVelocity = 0;
  }

  computeB(h) {
    this.a;
    const b = this.b;
    this.bi;
    this.bj;
    const axisA = this.axisA;
    const axisB = this.axisB;
    const GA = this.jacobianElementA;
    const GB = this.jacobianElementB; // g = 0
    // gdot = axisA * wi - axisB * wj
    // gdot = G * W = G * [vi wi vj wj]
    // =>
    // G = [0 axisA 0 -axisB]

    GA.rotational.copy(axisA);
    axisB.negate(GB.rotational);
    const GW = this.computeGW() - this.targetVelocity;
    const GiMf = this.computeGiMf();
    const B = -GW * b - h * GiMf;
    return B;
  }

}

/**
 * Hinge constraint. Think of it as a door hinge. It tries to keep the door in the correct place and with the correct orientation.
 */
class HingeConstraint extends PointToPointConstraint {
  /**
   * Rotation axis, defined locally in bodyA.
   */

  /**
   * Rotation axis, defined locally in bodyB.
   */
  constructor(bodyA, bodyB, options) {
    if (options === void 0) {
      options = {};
    }

    const maxForce = typeof options.maxForce !== 'undefined' ? options.maxForce : 1e6;
    const pivotA = options.pivotA ? options.pivotA.clone() : new Vec3();
    const pivotB = options.pivotB ? options.pivotB.clone() : new Vec3();
    super(bodyA, pivotA, bodyB, pivotB, maxForce);
    const axisA = this.axisA = options.axisA ? options.axisA.clone() : new Vec3(1, 0, 0);
    axisA.normalize();
    const axisB = this.axisB = options.axisB ? options.axisB.clone() : new Vec3(1, 0, 0);
    axisB.normalize();
    this.collideConnected = !!options.collideConnected;
    const rotational1 = this.rotationalEquation1 = new RotationalEquation(bodyA, bodyB, options);
    const rotational2 = this.rotationalEquation2 = new RotationalEquation(bodyA, bodyB, options);
    const motor = this.motorEquation = new RotationalMotorEquation(bodyA, bodyB, maxForce);
    motor.enabled = false; // Not enabled by default
    // Equations to be fed to the solver

    this.equations.push(rotational1, rotational2, motor);
  }
  /**
   * enableMotor
   */


  enableMotor() {
    this.motorEquation.enabled = true;
  }
  /**
   * disableMotor
   */


  disableMotor() {
    this.motorEquation.enabled = false;
  }
  /**
   * setMotorSpeed
   */


  setMotorSpeed(speed) {
    this.motorEquation.targetVelocity = speed;
  }
  /**
   * setMotorMaxForce
   */


  setMotorMaxForce(maxForce) {
    this.motorEquation.maxForce = maxForce;
    this.motorEquation.minForce = -maxForce;
  }
  /**
   * update
   */


  update() {
    const bodyA = this.bodyA;
    const bodyB = this.bodyB;
    const motor = this.motorEquation;
    const r1 = this.rotationalEquation1;
    const r2 = this.rotationalEquation2;
    const worldAxisA = HingeConstraint_update_tmpVec1;
    const worldAxisB = HingeConstraint_update_tmpVec2;
    const axisA = this.axisA;
    const axisB = this.axisB;
    super.update(); // Get world axes

    bodyA.quaternion.vmult(axisA, worldAxisA);
    bodyB.quaternion.vmult(axisB, worldAxisB);
    worldAxisA.tangents(r1.axisA, r2.axisA);
    r1.axisB.copy(worldAxisB);
    r2.axisB.copy(worldAxisB);

    if (this.motorEquation.enabled) {
      bodyA.quaternion.vmult(this.axisA, motor.axisA);
      bodyB.quaternion.vmult(this.axisB, motor.axisB);
    }
  }

}
const HingeConstraint_update_tmpVec1 = new Vec3();
const HingeConstraint_update_tmpVec2 = new Vec3();

/**
 * Constrains the slipping in a contact along a tangent
 */
class FrictionEquation extends Equation {
  // Tangent

  /**
   * @param slipForce should be +-F_friction = +-mu * F_normal = +-mu * m * g
   */
  constructor(bodyA, bodyB, slipForce) {
    super(bodyA, bodyB, -slipForce, slipForce);
    this.ri = new Vec3();
    this.rj = new Vec3();
    this.t = new Vec3();
  }

  computeB(h) {
    this.a;
    const b = this.b;
    this.bi;
    this.bj;
    const ri = this.ri;
    const rj = this.rj;
    const rixt = FrictionEquation_computeB_temp1;
    const rjxt = FrictionEquation_computeB_temp2;
    const t = this.t; // Caluclate cross products

    ri.cross(t, rixt);
    rj.cross(t, rjxt); // G = [-t -rixt t rjxt]
    // And remember, this is a pure velocity constraint, g is always zero!

    const GA = this.jacobianElementA;
    const GB = this.jacobianElementB;
    t.negate(GA.spatial);
    rixt.negate(GA.rotational);
    GB.spatial.copy(t);
    GB.rotational.copy(rjxt);
    const GW = this.computeGW();
    const GiMf = this.computeGiMf();
    const B = -GW * b - h * GiMf;
    return B;
  }

}
const FrictionEquation_computeB_temp1 = new Vec3();
const FrictionEquation_computeB_temp2 = new Vec3();

/**
 * Defines what happens when two materials meet.
 * @todo Refactor materials to materialA and materialB
 */
class ContactMaterial {
  /**
   * Identifier of this material.
   */

  /**
   * Participating materials.
   */

  /**
   * Friction coefficient.
   * @default 0.3
   */

  /**
   * Restitution coefficient.
   * @default 0.3
   */

  /**
   * Stiffness of the produced contact equations.
   * @default 1e7
   */

  /**
   * Relaxation time of the produced contact equations.
   * @default 3
   */

  /**
   * Stiffness of the produced friction equations.
   * @default 1e7
   */

  /**
   * Relaxation time of the produced friction equations
   * @default 3
   */
  constructor(m1, m2, options) {
    options = Utils.defaults(options, {
      friction: 0.3,
      restitution: 0.3,
      contactEquationStiffness: 1e7,
      contactEquationRelaxation: 3,
      frictionEquationStiffness: 1e7,
      frictionEquationRelaxation: 3
    });
    this.id = ContactMaterial.idCounter++;
    this.materials = [m1, m2];
    this.friction = options.friction;
    this.restitution = options.restitution;
    this.contactEquationStiffness = options.contactEquationStiffness;
    this.contactEquationRelaxation = options.contactEquationRelaxation;
    this.frictionEquationStiffness = options.frictionEquationStiffness;
    this.frictionEquationRelaxation = options.frictionEquationRelaxation;
  }

}
ContactMaterial.idCounter = 0;

/**
 * Defines a physics material.
 */
class Material {
  /**
   * Material name.
   * If options is a string, name will be set to that string.
   * @todo Deprecate this
   */

  /** Material id. */

  /**
   * Friction for this material.
   * If non-negative, it will be used instead of the friction given by ContactMaterials. If there's no matching ContactMaterial, the value from `defaultContactMaterial` in the World will be used.
   */

  /**
   * Restitution for this material.
   * If non-negative, it will be used instead of the restitution given by ContactMaterials. If there's no matching ContactMaterial, the value from `defaultContactMaterial` in the World will be used.
   */
  constructor(options) {
    if (options === void 0) {
      options = {};
    }

    let name = ''; // Backwards compatibility fix

    if (typeof options === 'string') {
      //console.warn(`Passing a string to MaterialOptions is deprecated, and has no effect`)
      name = options;
      options = {};
    }

    this.name = name;
    this.id = Material.idCounter++;
    this.friction = typeof options.friction !== 'undefined' ? options.friction : -1;
    this.restitution = typeof options.restitution !== 'undefined' ? options.restitution : -1;
  }

}
Material.idCounter = 0;

/**
 * A spring, connecting two bodies.
 * @example
 *     const spring = new Spring(boxBody, sphereBody, {
 *       restLength: 0,
 *       stiffness: 50,
 *       damping: 1,
 *     })
 *
 *     // Compute the force after each step
 *     world.addEventListener('postStep', (event) => {
 *       spring.applyForce()
 *     })
 */
class Spring {
  /**
   * Rest length of the spring. A number > 0.
   * @default 1
   */

  /**
   * Stiffness of the spring. A number >= 0.
   * @default 100
   */

  /**
   * Damping of the spring. A number >= 0.
   * @default 1
   */

  /**
   * First connected body.
   */

  /**
   * Second connected body.
   */

  /**
   * Anchor for bodyA in local bodyA coordinates.
   * Where to hook the spring to body A, in local body coordinates.
   * @default new Vec3()
   */

  /**
   * Anchor for bodyB in local bodyB coordinates.
   * Where to hook the spring to body B, in local body coordinates.
   * @default new Vec3()
   */
  constructor(bodyA, bodyB, options) {
    if (options === void 0) {
      options = {};
    }

    this.restLength = typeof options.restLength === 'number' ? options.restLength : 1;
    this.stiffness = options.stiffness || 100;
    this.damping = options.damping || 1;
    this.bodyA = bodyA;
    this.bodyB = bodyB;
    this.localAnchorA = new Vec3();
    this.localAnchorB = new Vec3();

    if (options.localAnchorA) {
      this.localAnchorA.copy(options.localAnchorA);
    }

    if (options.localAnchorB) {
      this.localAnchorB.copy(options.localAnchorB);
    }

    if (options.worldAnchorA) {
      this.setWorldAnchorA(options.worldAnchorA);
    }

    if (options.worldAnchorB) {
      this.setWorldAnchorB(options.worldAnchorB);
    }
  }
  /**
   * Set the anchor point on body A, using world coordinates.
   */


  setWorldAnchorA(worldAnchorA) {
    this.bodyA.pointToLocalFrame(worldAnchorA, this.localAnchorA);
  }
  /**
   * Set the anchor point on body B, using world coordinates.
   */


  setWorldAnchorB(worldAnchorB) {
    this.bodyB.pointToLocalFrame(worldAnchorB, this.localAnchorB);
  }
  /**
   * Get the anchor point on body A, in world coordinates.
   * @param result The vector to store the result in.
   */


  getWorldAnchorA(result) {
    this.bodyA.pointToWorldFrame(this.localAnchorA, result);
  }
  /**
   * Get the anchor point on body B, in world coordinates.
   * @param result The vector to store the result in.
   */


  getWorldAnchorB(result) {
    this.bodyB.pointToWorldFrame(this.localAnchorB, result);
  }
  /**
   * Apply the spring force to the connected bodies.
   */


  applyForce() {
    const k = this.stiffness;
    const d = this.damping;
    const l = this.restLength;
    const bodyA = this.bodyA;
    const bodyB = this.bodyB;
    const r = applyForce_r;
    const r_unit = applyForce_r_unit;
    const u = applyForce_u;
    const f = applyForce_f;
    const tmp = applyForce_tmp;
    const worldAnchorA = applyForce_worldAnchorA;
    const worldAnchorB = applyForce_worldAnchorB;
    const ri = applyForce_ri;
    const rj = applyForce_rj;
    const ri_x_f = applyForce_ri_x_f;
    const rj_x_f = applyForce_rj_x_f; // Get world anchors

    this.getWorldAnchorA(worldAnchorA);
    this.getWorldAnchorB(worldAnchorB); // Get offset points

    worldAnchorA.vsub(bodyA.position, ri);
    worldAnchorB.vsub(bodyB.position, rj); // Compute distance vector between world anchor points

    worldAnchorB.vsub(worldAnchorA, r);
    const rlen = r.length();
    r_unit.copy(r);
    r_unit.normalize(); // Compute relative velocity of the anchor points, u

    bodyB.velocity.vsub(bodyA.velocity, u); // Add rotational velocity

    bodyB.angularVelocity.cross(rj, tmp);
    u.vadd(tmp, u);
    bodyA.angularVelocity.cross(ri, tmp);
    u.vsub(tmp, u); // F = - k * ( x - L ) - D * ( u )

    r_unit.scale(-k * (rlen - l) - d * u.dot(r_unit), f); // Add forces to bodies

    bodyA.force.vsub(f, bodyA.force);
    bodyB.force.vadd(f, bodyB.force); // Angular force

    ri.cross(f, ri_x_f);
    rj.cross(f, rj_x_f);
    bodyA.torque.vsub(ri_x_f, bodyA.torque);
    bodyB.torque.vadd(rj_x_f, bodyB.torque);
  }

}
const applyForce_r = new Vec3();
const applyForce_r_unit = new Vec3();
const applyForce_u = new Vec3();
const applyForce_f = new Vec3();
const applyForce_worldAnchorA = new Vec3();
const applyForce_worldAnchorB = new Vec3();
const applyForce_ri = new Vec3();
const applyForce_rj = new Vec3();
const applyForce_ri_x_f = new Vec3();
const applyForce_rj_x_f = new Vec3();
const applyForce_tmp = new Vec3();

/**
 * WheelInfo
 */
class WheelInfo {
  /**
   * Max travel distance of the suspension, in meters.
   * @default 1
   */

  /**
   * Speed to apply to the wheel rotation when the wheel is sliding.
   * @default -0.1
   */

  /**
   * If the customSlidingRotationalSpeed should be used.
   * @default false
   */

  /**
   * sliding
   */

  /**
   * Connection point, defined locally in the chassis body frame.
   */

  /**
   * chassisConnectionPointWorld
   */

  /**
   * directionLocal
   */

  /**
   * directionWorld
   */

  /**
   * axleLocal
   */

  /**
   * axleWorld
   */

  /**
   * suspensionRestLength
   * @default 1
   */

  /**
   * suspensionMaxLength
   * @default 2
   */

  /**
   * radius
   * @default 1
   */

  /**
   * suspensionStiffness
   * @default 100
   */

  /**
   * dampingCompression
   * @default 10
   */

  /**
   * dampingRelaxation
   * @default 10
   */

  /**
   * frictionSlip
   * @default 10.5
   */

  /** forwardAcceleration */

  /** sideAcceleration */

  /**
   * steering
   * @default 0
   */

  /**
   * Rotation value, in radians.
   * @default 0
   */

  /**
   * deltaRotation
   * @default 0
   */

  /**
   * rollInfluence
   * @default 0.01
   */

  /**
   * maxSuspensionForce
   */

  /**
   * engineForce
   */

  /**
   * brake
   */

  /**
   * isFrontWheel
   * @default true
   */

  /**
   * clippedInvContactDotSuspension
   * @default 1
   */

  /**
   * suspensionRelativeVelocity
   * @default 0
   */

  /**
   * suspensionForce
   * @default 0
   */

  /**
   * slipInfo
   */

  /**
   * skidInfo
   * @default 0
   */

  /**
   * suspensionLength
   * @default 0
   */

  /**
   * sideImpulse
   */

  /**
   * forwardImpulse
   */

  /**
   * The result from raycasting.
   */

  /**
   * Wheel world transform.
   */

  /**
   * isInContact
   */
  constructor(options) {
    if (options === void 0) {
      options = {};
    }

    options = Utils.defaults(options, {
      chassisConnectionPointLocal: new Vec3(),
      chassisConnectionPointWorld: new Vec3(),
      directionLocal: new Vec3(),
      directionWorld: new Vec3(),
      axleLocal: new Vec3(),
      axleWorld: new Vec3(),
      suspensionRestLength: 1,
      suspensionMaxLength: 2,
      radius: 1,
      suspensionStiffness: 100,
      dampingCompression: 10,
      dampingRelaxation: 10,
      frictionSlip: 10.5,
      forwardAcceleration: 1,
      sideAcceleration: 1,
      steering: 0,
      rotation: 0,
      deltaRotation: 0,
      rollInfluence: 0.01,
      maxSuspensionForce: Number.MAX_VALUE,
      isFrontWheel: true,
      clippedInvContactDotSuspension: 1,
      suspensionRelativeVelocity: 0,
      suspensionForce: 0,
      slipInfo: 0,
      skidInfo: 0,
      suspensionLength: 0,
      maxSuspensionTravel: 1,
      useCustomSlidingRotationalSpeed: false,
      customSlidingRotationalSpeed: -0.1
    });
    this.maxSuspensionTravel = options.maxSuspensionTravel;
    this.customSlidingRotationalSpeed = options.customSlidingRotationalSpeed;
    this.useCustomSlidingRotationalSpeed = options.useCustomSlidingRotationalSpeed;
    this.sliding = false;
    this.chassisConnectionPointLocal = options.chassisConnectionPointLocal.clone();
    this.chassisConnectionPointWorld = options.chassisConnectionPointWorld.clone();
    this.directionLocal = options.directionLocal.clone();
    this.directionWorld = options.directionWorld.clone();
    this.axleLocal = options.axleLocal.clone();
    this.axleWorld = options.axleWorld.clone();
    this.suspensionRestLength = options.suspensionRestLength;
    this.suspensionMaxLength = options.suspensionMaxLength;
    this.radius = options.radius;
    this.suspensionStiffness = options.suspensionStiffness;
    this.dampingCompression = options.dampingCompression;
    this.dampingRelaxation = options.dampingRelaxation;
    this.frictionSlip = options.frictionSlip;
    this.forwardAcceleration = options.forwardAcceleration;
    this.sideAcceleration = options.sideAcceleration;
    this.steering = 0;
    this.rotation = 0;
    this.deltaRotation = 0;
    this.rollInfluence = options.rollInfluence;
    this.maxSuspensionForce = options.maxSuspensionForce;
    this.engineForce = 0;
    this.brake = 0;
    this.isFrontWheel = options.isFrontWheel;
    this.clippedInvContactDotSuspension = 1;
    this.suspensionRelativeVelocity = 0;
    this.suspensionForce = 0;
    this.slipInfo = 0;
    this.skidInfo = 0;
    this.suspensionLength = 0;
    this.sideImpulse = 0;
    this.forwardImpulse = 0;
    this.raycastResult = new RaycastResult();
    this.worldTransform = new Transform();
    this.isInContact = false;
  }

  updateWheel(chassis) {
    const raycastResult = this.raycastResult;

    if (this.isInContact) {
      const project = raycastResult.hitNormalWorld.dot(raycastResult.directionWorld);
      raycastResult.hitPointWorld.vsub(chassis.position, relpos);
      chassis.getVelocityAtWorldPoint(relpos, chassis_velocity_at_contactPoint);
      const projVel = raycastResult.hitNormalWorld.dot(chassis_velocity_at_contactPoint);

      if (project >= -0.1) {
        this.suspensionRelativeVelocity = 0.0;
        this.clippedInvContactDotSuspension = 1.0 / 0.1;
      } else {
        const inv = -1 / project;
        this.suspensionRelativeVelocity = projVel * inv;
        this.clippedInvContactDotSuspension = inv;
      }
    } else {
      // Not in contact : position wheel in a nice (rest length) position
      raycastResult.suspensionLength = this.suspensionRestLength;
      this.suspensionRelativeVelocity = 0.0;
      raycastResult.directionWorld.scale(-1, raycastResult.hitNormalWorld);
      this.clippedInvContactDotSuspension = 1.0;
    }
  }

}
const chassis_velocity_at_contactPoint = new Vec3();
const relpos = new Vec3();

/**
 * Vehicle helper class that casts rays from the wheel positions towards the ground and applies forces.
 */
class RaycastVehicle {
  /** The car chassis body. */

  /** The wheels. */

  /** Will be set to true if the car is sliding. */

  /** Index of the right axis. x=0, y=1, z=2 */

  /** Index of the forward axis. x=0, y=1, z=2 */

  /** Index of the up axis. x=0, y=1, z=2 */

  /** The constraints. */

  /** Optional pre-step callback. */

  /** Number of wheels on the ground. */
  constructor(options) {
    this.chassisBody = options.chassisBody;
    this.wheelInfos = [];
    this.sliding = false;
    this.world = null;
    this.indexRightAxis = typeof options.indexRightAxis !== 'undefined' ? options.indexRightAxis : 2;
    this.indexForwardAxis = typeof options.indexForwardAxis !== 'undefined' ? options.indexForwardAxis : 0;
    this.indexUpAxis = typeof options.indexUpAxis !== 'undefined' ? options.indexUpAxis : 1;
    this.constraints = [];

    this.preStepCallback = () => {};

    this.currentVehicleSpeedKmHour = 0;
    this.numWheelsOnGround = 0;
  }
  /**
   * Add a wheel. For information about the options, see `WheelInfo`.
   */


  addWheel(options) {
    if (options === void 0) {
      options = {};
    }

    const info = new WheelInfo(options);
    const index = this.wheelInfos.length;
    this.wheelInfos.push(info);
    return index;
  }
  /**
   * Set the steering value of a wheel.
   */


  setSteeringValue(value, wheelIndex) {
    const wheel = this.wheelInfos[wheelIndex];
    wheel.steering = value;
  }
  /**
   * Set the wheel force to apply on one of the wheels each time step
   */


  applyEngineForce(value, wheelIndex) {
    this.wheelInfos[wheelIndex].engineForce = value;
  }
  /**
   * Set the braking force of a wheel
   */


  setBrake(brake, wheelIndex) {
    this.wheelInfos[wheelIndex].brake = brake;
  }
  /**
   * Add the vehicle including its constraints to the world.
   */


  addToWorld(world) {
    world.addBody(this.chassisBody);
    const that = this;

    this.preStepCallback = () => {
      that.updateVehicle(world.dt);
    };

    world.addEventListener('preStep', this.preStepCallback);
    this.world = world;
  }
  /**
   * Get one of the wheel axles, world-oriented.
   */


  getVehicleAxisWorld(axisIndex, result) {
    result.set(axisIndex === 0 ? 1 : 0, axisIndex === 1 ? 1 : 0, axisIndex === 2 ? 1 : 0);
    this.chassisBody.vectorToWorldFrame(result, result);
  }

  updateVehicle(timeStep) {
    const wheelInfos = this.wheelInfos;
    const numWheels = wheelInfos.length;
    const chassisBody = this.chassisBody;

    for (let i = 0; i < numWheels; i++) {
      this.updateWheelTransform(i);
    }

    this.currentVehicleSpeedKmHour = 3.6 * chassisBody.velocity.length();
    const forwardWorld = new Vec3();
    this.getVehicleAxisWorld(this.indexForwardAxis, forwardWorld);

    if (forwardWorld.dot(chassisBody.velocity) < 0) {
      this.currentVehicleSpeedKmHour *= -1;
    } // simulate suspension


    for (let i = 0; i < numWheels; i++) {
      this.castRay(wheelInfos[i]);
    }

    this.updateSuspension(timeStep);
    const impulse = new Vec3();
    const relpos = new Vec3();

    for (let i = 0; i < numWheels; i++) {
      //apply suspension force
      const wheel = wheelInfos[i];
      let suspensionForce = wheel.suspensionForce;

      if (suspensionForce > wheel.maxSuspensionForce) {
        suspensionForce = wheel.maxSuspensionForce;
      }

      wheel.raycastResult.hitNormalWorld.scale(suspensionForce * timeStep, impulse);
      wheel.raycastResult.hitPointWorld.vsub(chassisBody.position, relpos);
      chassisBody.applyImpulse(impulse, relpos);
    }

    this.updateFriction(timeStep);
    const hitNormalWorldScaledWithProj = new Vec3();
    const fwd = new Vec3();
    const vel = new Vec3();

    for (let i = 0; i < numWheels; i++) {
      const wheel = wheelInfos[i]; //const relpos = new Vec3();
      //wheel.chassisConnectionPointWorld.vsub(chassisBody.position, relpos);

      chassisBody.getVelocityAtWorldPoint(wheel.chassisConnectionPointWorld, vel); // Hack to get the rotation in the correct direction

      let m = 1;

      switch (this.indexUpAxis) {
        case 1:
          m = -1;
          break;
      }

      if (wheel.isInContact) {
        this.getVehicleAxisWorld(this.indexForwardAxis, fwd);
        const proj = fwd.dot(wheel.raycastResult.hitNormalWorld);
        wheel.raycastResult.hitNormalWorld.scale(proj, hitNormalWorldScaledWithProj);
        fwd.vsub(hitNormalWorldScaledWithProj, fwd);
        const proj2 = fwd.dot(vel);
        wheel.deltaRotation = m * proj2 * timeStep / wheel.radius;
      }

      if ((wheel.sliding || !wheel.isInContact) && wheel.engineForce !== 0 && wheel.useCustomSlidingRotationalSpeed) {
        // Apply custom rotation when accelerating and sliding
        wheel.deltaRotation = (wheel.engineForce > 0 ? 1 : -1) * wheel.customSlidingRotationalSpeed * timeStep;
      } // Lock wheels


      if (Math.abs(wheel.brake) > Math.abs(wheel.engineForce)) {
        wheel.deltaRotation = 0;
      }

      wheel.rotation += wheel.deltaRotation; // Use the old value

      wheel.deltaRotation *= 0.99; // damping of rotation when not in contact
    }
  }

  updateSuspension(deltaTime) {
    const chassisBody = this.chassisBody;
    const chassisMass = chassisBody.mass;
    const wheelInfos = this.wheelInfos;
    const numWheels = wheelInfos.length;

    for (let w_it = 0; w_it < numWheels; w_it++) {
      const wheel = wheelInfos[w_it];

      if (wheel.isInContact) {
        let force; // Spring

        const susp_length = wheel.suspensionRestLength;
        const current_length = wheel.suspensionLength;
        const length_diff = susp_length - current_length;
        force = wheel.suspensionStiffness * length_diff * wheel.clippedInvContactDotSuspension; // Damper

        const projected_rel_vel = wheel.suspensionRelativeVelocity;
        let susp_damping;

        if (projected_rel_vel < 0) {
          susp_damping = wheel.dampingCompression;
        } else {
          susp_damping = wheel.dampingRelaxation;
        }

        force -= susp_damping * projected_rel_vel;
        wheel.suspensionForce = force * chassisMass;

        if (wheel.suspensionForce < 0) {
          wheel.suspensionForce = 0;
        }
      } else {
        wheel.suspensionForce = 0;
      }
    }
  }
  /**
   * Remove the vehicle including its constraints from the world.
   */


  removeFromWorld(world) {
    this.constraints;
    world.removeBody(this.chassisBody);
    world.removeEventListener('preStep', this.preStepCallback);
    this.world = null;
  }

  castRay(wheel) {
    const rayvector = castRay_rayvector;
    const target = castRay_target;
    this.updateWheelTransformWorld(wheel);
    const chassisBody = this.chassisBody;
    let depth = -1;
    const raylen = wheel.suspensionRestLength + wheel.radius;
    wheel.directionWorld.scale(raylen, rayvector);
    const source = wheel.chassisConnectionPointWorld;
    source.vadd(rayvector, target);
    const raycastResult = wheel.raycastResult;
    raycastResult.reset(); // Turn off ray collision with the chassis temporarily

    const oldState = chassisBody.collisionResponse;
    chassisBody.collisionResponse = false; // Cast ray against world

    this.world.rayTest(source, target, raycastResult);
    chassisBody.collisionResponse = oldState;
    const object = raycastResult.body;
    wheel.raycastResult.groundObject = 0;

    if (object) {
      depth = raycastResult.distance;
      wheel.raycastResult.hitNormalWorld = raycastResult.hitNormalWorld;
      wheel.isInContact = true;
      const hitDistance = raycastResult.distance;
      wheel.suspensionLength = hitDistance - wheel.radius; // clamp on max suspension travel

      const minSuspensionLength = wheel.suspensionRestLength - wheel.maxSuspensionTravel;
      const maxSuspensionLength = wheel.suspensionRestLength + wheel.maxSuspensionTravel;

      if (wheel.suspensionLength < minSuspensionLength) {
        wheel.suspensionLength = minSuspensionLength;
      }

      if (wheel.suspensionLength > maxSuspensionLength) {
        wheel.suspensionLength = maxSuspensionLength;
        wheel.raycastResult.reset();
      }

      const denominator = wheel.raycastResult.hitNormalWorld.dot(wheel.directionWorld);
      const chassis_velocity_at_contactPoint = new Vec3();
      chassisBody.getVelocityAtWorldPoint(wheel.raycastResult.hitPointWorld, chassis_velocity_at_contactPoint);
      const projVel = wheel.raycastResult.hitNormalWorld.dot(chassis_velocity_at_contactPoint);

      if (denominator >= -0.1) {
        wheel.suspensionRelativeVelocity = 0;
        wheel.clippedInvContactDotSuspension = 1 / 0.1;
      } else {
        const inv = -1 / denominator;
        wheel.suspensionRelativeVelocity = projVel * inv;
        wheel.clippedInvContactDotSuspension = inv;
      }
    } else {
      //put wheel info as in rest position
      wheel.suspensionLength = wheel.suspensionRestLength + 0 * wheel.maxSuspensionTravel;
      wheel.suspensionRelativeVelocity = 0.0;
      wheel.directionWorld.scale(-1, wheel.raycastResult.hitNormalWorld);
      wheel.clippedInvContactDotSuspension = 1.0;
    }

    return depth;
  }

  updateWheelTransformWorld(wheel) {
    wheel.isInContact = false;
    const chassisBody = this.chassisBody;
    chassisBody.pointToWorldFrame(wheel.chassisConnectionPointLocal, wheel.chassisConnectionPointWorld);
    chassisBody.vectorToWorldFrame(wheel.directionLocal, wheel.directionWorld);
    chassisBody.vectorToWorldFrame(wheel.axleLocal, wheel.axleWorld);
  }
  /**
   * Update one of the wheel transform.
   * Note when rendering wheels: during each step, wheel transforms are updated BEFORE the chassis; ie. their position becomes invalid after the step. Thus when you render wheels, you must update wheel transforms before rendering them. See raycastVehicle demo for an example.
   * @param wheelIndex The wheel index to update.
   */


  updateWheelTransform(wheelIndex) {
    const up = tmpVec4;
    const right = tmpVec5;
    const fwd = tmpVec6;
    const wheel = this.wheelInfos[wheelIndex];
    this.updateWheelTransformWorld(wheel);
    wheel.directionLocal.scale(-1, up);
    right.copy(wheel.axleLocal);
    up.cross(right, fwd);
    fwd.normalize();
    right.normalize(); // Rotate around steering over the wheelAxle

    const steering = wheel.steering;
    const steeringOrn = new Quaternion();
    steeringOrn.setFromAxisAngle(up, steering);
    const rotatingOrn = new Quaternion();
    rotatingOrn.setFromAxisAngle(right, wheel.rotation); // World rotation of the wheel

    const q = wheel.worldTransform.quaternion;
    this.chassisBody.quaternion.mult(steeringOrn, q);
    q.mult(rotatingOrn, q);
    q.normalize(); // world position of the wheel

    const p = wheel.worldTransform.position;
    p.copy(wheel.directionWorld);
    p.scale(wheel.suspensionLength, p);
    p.vadd(wheel.chassisConnectionPointWorld, p);
  }
  /**
   * Get the world transform of one of the wheels
   */


  getWheelTransformWorld(wheelIndex) {
    return this.wheelInfos[wheelIndex].worldTransform;
  }

  updateFriction(timeStep) {
    const surfNormalWS_scaled_proj = updateFriction_surfNormalWS_scaled_proj; //calculate the impulse, so that the wheels don't move sidewards

    const wheelInfos = this.wheelInfos;
    const numWheels = wheelInfos.length;
    const chassisBody = this.chassisBody;
    const forwardWS = updateFriction_forwardWS;
    const axle = updateFriction_axle;
    this.numWheelsOnGround = 0;

    for (let i = 0; i < numWheels; i++) {
      const wheel = wheelInfos[i];
      const groundObject = wheel.raycastResult.body;

      if (groundObject) {
        this.numWheelsOnGround++;
      }

      wheel.sideImpulse = 0;
      wheel.forwardImpulse = 0;

      if (!forwardWS[i]) {
        forwardWS[i] = new Vec3();
      }

      if (!axle[i]) {
        axle[i] = new Vec3();
      }
    }

    for (let i = 0; i < numWheels; i++) {
      const wheel = wheelInfos[i];
      const groundObject = wheel.raycastResult.body;

      if (groundObject) {
        const axlei = axle[i];
        const wheelTrans = this.getWheelTransformWorld(i); // Get world axle

        wheelTrans.vectorToWorldFrame(directions[this.indexRightAxis], axlei);
        const surfNormalWS = wheel.raycastResult.hitNormalWorld;
        const proj = axlei.dot(surfNormalWS);
        surfNormalWS.scale(proj, surfNormalWS_scaled_proj);
        axlei.vsub(surfNormalWS_scaled_proj, axlei);
        axlei.normalize();
        surfNormalWS.cross(axlei, forwardWS[i]);
        forwardWS[i].normalize();
        wheel.sideImpulse = resolveSingleBilateral(chassisBody, wheel.raycastResult.hitPointWorld, groundObject, wheel.raycastResult.hitPointWorld, axlei);
        wheel.sideImpulse *= sideFrictionStiffness2;
      }
    }

    const sideFactor = 1;
    const fwdFactor = 0.5;
    this.sliding = false;

    for (let i = 0; i < numWheels; i++) {
      const wheel = wheelInfos[i];
      const groundObject = wheel.raycastResult.body;
      let rollingFriction = 0;
      wheel.slipInfo = 1;

      if (groundObject) {
        const defaultRollingFrictionImpulse = 0;
        const maxImpulse = wheel.brake ? wheel.brake : defaultRollingFrictionImpulse; // btWheelContactPoint contactPt(chassisBody,groundObject,wheelInfraycastInfo.hitPointWorld,forwardWS[wheel],maxImpulse);
        // rollingFriction = calcRollingFriction(contactPt);

        rollingFriction = calcRollingFriction(chassisBody, groundObject, wheel.raycastResult.hitPointWorld, forwardWS[i], maxImpulse);
        rollingFriction += wheel.engineForce * timeStep; // rollingFriction = 0;

        const factor = maxImpulse / rollingFriction;
        wheel.slipInfo *= factor;
      } //switch between active rolling (throttle), braking and non-active rolling friction (nthrottle/break)


      wheel.forwardImpulse = 0;
      wheel.skidInfo = 1;

      if (groundObject) {
        wheel.skidInfo = 1;
        const maximp = wheel.suspensionForce * timeStep * wheel.frictionSlip;
        const maximpSide = maximp;
        const maximpSquared = maximp * maximpSide;
        wheel.forwardImpulse = rollingFriction; //wheelInfo.engineForce* timeStep;

        const x = wheel.forwardImpulse * fwdFactor / wheel.forwardAcceleration;
        const y = wheel.sideImpulse * sideFactor / wheel.sideAcceleration;
        const impulseSquared = x * x + y * y;
        wheel.sliding = false;

        if (impulseSquared > maximpSquared) {
          this.sliding = true;
          wheel.sliding = true;
          const factor = maximp / Math.sqrt(impulseSquared);
          wheel.skidInfo *= factor;
        }
      }
    }

    if (this.sliding) {
      for (let i = 0; i < numWheels; i++) {
        const wheel = wheelInfos[i];

        if (wheel.sideImpulse !== 0) {
          if (wheel.skidInfo < 1) {
            wheel.forwardImpulse *= wheel.skidInfo;
            wheel.sideImpulse *= wheel.skidInfo;
          }
        }
      }
    } // apply the impulses


    for (let i = 0; i < numWheels; i++) {
      const wheel = wheelInfos[i];
      const rel_pos = new Vec3();
      wheel.raycastResult.hitPointWorld.vsub(chassisBody.position, rel_pos); // cannons applyimpulse is using world coord for the position
      //rel_pos.copy(wheel.raycastResult.hitPointWorld);

      if (wheel.forwardImpulse !== 0) {
        const impulse = new Vec3();
        forwardWS[i].scale(wheel.forwardImpulse, impulse);
        chassisBody.applyImpulse(impulse, rel_pos);
      }

      if (wheel.sideImpulse !== 0) {
        const groundObject = wheel.raycastResult.body;
        const rel_pos2 = new Vec3();
        wheel.raycastResult.hitPointWorld.vsub(groundObject.position, rel_pos2); //rel_pos2.copy(wheel.raycastResult.hitPointWorld);

        const sideImp = new Vec3();
        axle[i].scale(wheel.sideImpulse, sideImp); // Scale the relative position in the up direction with rollInfluence.
        // If rollInfluence is 1, the impulse will be applied on the hitPoint (easy to roll over), if it is zero it will be applied in the same plane as the center of mass (not easy to roll over).

        chassisBody.vectorToLocalFrame(rel_pos, rel_pos);
        rel_pos['xyz'[this.indexUpAxis]] *= wheel.rollInfluence;
        chassisBody.vectorToWorldFrame(rel_pos, rel_pos);
        chassisBody.applyImpulse(sideImp, rel_pos); //apply friction impulse on the ground

        sideImp.scale(-1, sideImp);
        groundObject.applyImpulse(sideImp, rel_pos2);
      }
    }
  }

}
new Vec3();
new Vec3();
new Vec3();
const tmpVec4 = new Vec3();
const tmpVec5 = new Vec3();
const tmpVec6 = new Vec3();
new Ray();
new Vec3();
const castRay_rayvector = new Vec3();
const castRay_target = new Vec3();
const directions = [new Vec3(1, 0, 0), new Vec3(0, 1, 0), new Vec3(0, 0, 1)];
const updateFriction_surfNormalWS_scaled_proj = new Vec3();
const updateFriction_axle = [];
const updateFriction_forwardWS = [];
const sideFrictionStiffness2 = 1;
const calcRollingFriction_vel1 = new Vec3();
const calcRollingFriction_vel2 = new Vec3();
const calcRollingFriction_vel = new Vec3();

function calcRollingFriction(body0, body1, frictionPosWorld, frictionDirectionWorld, maxImpulse) {
  let j1 = 0;
  const contactPosWorld = frictionPosWorld; // const rel_pos1 = new Vec3();
  // const rel_pos2 = new Vec3();

  const vel1 = calcRollingFriction_vel1;
  const vel2 = calcRollingFriction_vel2;
  const vel = calcRollingFriction_vel; // contactPosWorld.vsub(body0.position, rel_pos1);
  // contactPosWorld.vsub(body1.position, rel_pos2);

  body0.getVelocityAtWorldPoint(contactPosWorld, vel1);
  body1.getVelocityAtWorldPoint(contactPosWorld, vel2);
  vel1.vsub(vel2, vel);
  const vrel = frictionDirectionWorld.dot(vel);
  const denom0 = computeImpulseDenominator(body0, frictionPosWorld, frictionDirectionWorld);
  const denom1 = computeImpulseDenominator(body1, frictionPosWorld, frictionDirectionWorld);
  const relaxation = 1;
  const jacDiagABInv = relaxation / (denom0 + denom1); // calculate j that moves us to zero relative velocity

  j1 = -vrel * jacDiagABInv;

  if (maxImpulse < j1) {
    j1 = maxImpulse;
  }

  if (j1 < -maxImpulse) {
    j1 = -maxImpulse;
  }

  return j1;
}

const computeImpulseDenominator_r0 = new Vec3();
const computeImpulseDenominator_c0 = new Vec3();
const computeImpulseDenominator_vec = new Vec3();
const computeImpulseDenominator_m = new Vec3();

function computeImpulseDenominator(body, pos, normal) {
  const r0 = computeImpulseDenominator_r0;
  const c0 = computeImpulseDenominator_c0;
  const vec = computeImpulseDenominator_vec;
  const m = computeImpulseDenominator_m;
  pos.vsub(body.position, r0);
  r0.cross(normal, c0);
  body.invInertiaWorld.vmult(c0, m);
  m.cross(r0, vec);
  return body.invMass + normal.dot(vec);
}

const resolveSingleBilateral_vel1 = new Vec3();
const resolveSingleBilateral_vel2 = new Vec3();
const resolveSingleBilateral_vel = new Vec3(); // bilateral constraint between two dynamic objects

function resolveSingleBilateral(body1, pos1, body2, pos2, normal) {
  const normalLenSqr = normal.lengthSquared();

  if (normalLenSqr > 1.1) {
    return 0; // no impulse
  } // const rel_pos1 = new Vec3();
  // const rel_pos2 = new Vec3();
  // pos1.vsub(body1.position, rel_pos1);
  // pos2.vsub(body2.position, rel_pos2);


  const vel1 = resolveSingleBilateral_vel1;
  const vel2 = resolveSingleBilateral_vel2;
  const vel = resolveSingleBilateral_vel;
  body1.getVelocityAtWorldPoint(pos1, vel1);
  body2.getVelocityAtWorldPoint(pos2, vel2);
  vel1.vsub(vel2, vel);
  const rel_vel = normal.dot(vel);
  const contactDamping = 0.2;
  const massTerm = 1 / (body1.invMass + body2.invMass);
  const impulse = -contactDamping * rel_vel * massTerm;
  return impulse;
}

/**
 * Spherical shape
 * @example
 *     const radius = 1
 *     const sphereShape = new CANNON.Sphere(radius)
 *     const sphereBody = new CANNON.Body({ mass: 1, shape: sphereShape })
 *     world.addBody(sphereBody)
 */
class Sphere extends Shape {
  /**
   * The radius of the sphere.
   */

  /**
   *
   * @param radius The radius of the sphere, a non-negative number.
   */
  constructor(radius) {
    super({
      type: Shape.types.SPHERE
    });
    this.radius = radius !== undefined ? radius : 1.0;

    if (this.radius < 0) {
      throw new Error('The sphere radius cannot be negative.');
    }

    this.updateBoundingSphereRadius();
  }
  /** calculateLocalInertia */


  calculateLocalInertia(mass, target) {
    if (target === void 0) {
      target = new Vec3();
    }

    const I = 2.0 * mass * this.radius * this.radius / 5.0;
    target.x = I;
    target.y = I;
    target.z = I;
    return target;
  }
  /** volume */


  volume() {
    return 4.0 * Math.PI * Math.pow(this.radius, 3) / 3.0;
  }

  updateBoundingSphereRadius() {
    this.boundingSphereRadius = this.radius;
  }

  calculateWorldAABB(pos, quat, min, max) {
    const r = this.radius;
    const axes = ['x', 'y', 'z'];

    for (let i = 0; i < axes.length; i++) {
      const ax = axes[i];
      min[ax] = pos[ax] - r;
      max[ax] = pos[ax] + r;
    }
  }

}

/**
 * Simple vehicle helper class with spherical rigid body wheels.
 */
class RigidVehicle {
  /**
   * The bodies of the wheels.
   */

  /**
   * The chassis body.
   */

  /**
   * The constraints.
   */

  /**
   * The wheel axes.
   */

  /**
   * The wheel forces.
   */
  constructor(options) {
    if (options === void 0) {
      options = {};
    }

    this.wheelBodies = [];
    this.coordinateSystem = typeof options.coordinateSystem !== 'undefined' ? options.coordinateSystem.clone() : new Vec3(1, 2, 3);

    if (options.chassisBody) {
      this.chassisBody = options.chassisBody;
    } else {
      // No chassis body given. Create it!
      this.chassisBody = new Body({
        mass: 1,
        shape: new Box(new Vec3(5, 0.5, 2))
      });
    }

    this.constraints = [];
    this.wheelAxes = [];
    this.wheelForces = [];
  }
  /**
   * Add a wheel
   */


  addWheel(options) {
    if (options === void 0) {
      options = {};
    }

    let wheelBody;

    if (options.body) {
      wheelBody = options.body;
    } else {
      // No wheel body given. Create it!
      wheelBody = new Body({
        mass: 1,
        shape: new Sphere(1.2)
      });
    }

    this.wheelBodies.push(wheelBody);
    this.wheelForces.push(0); // Position constrain wheels

    const position = typeof options.position !== 'undefined' ? options.position.clone() : new Vec3(); // Set position locally to the chassis

    const worldPosition = new Vec3();
    this.chassisBody.pointToWorldFrame(position, worldPosition);
    wheelBody.position.set(worldPosition.x, worldPosition.y, worldPosition.z); // Constrain wheel

    const axis = typeof options.axis !== 'undefined' ? options.axis.clone() : new Vec3(0, 0, 1);
    this.wheelAxes.push(axis);
    const hingeConstraint = new HingeConstraint(this.chassisBody, wheelBody, {
      pivotA: position,
      axisA: axis,
      pivotB: Vec3.ZERO,
      axisB: axis,
      collideConnected: false
    });
    this.constraints.push(hingeConstraint);
    return this.wheelBodies.length - 1;
  }
  /**
   * Set the steering value of a wheel.
   * @todo check coordinateSystem
   */


  setSteeringValue(value, wheelIndex) {
    // Set angle of the hinge axis
    const axis = this.wheelAxes[wheelIndex];
    const c = Math.cos(value);
    const s = Math.sin(value);
    const x = axis.x;
    const z = axis.z;
    this.constraints[wheelIndex].axisA.set(-c * x + s * z, 0, s * x + c * z);
  }
  /**
   * Set the target rotational speed of the hinge constraint.
   */


  setMotorSpeed(value, wheelIndex) {
    const hingeConstraint = this.constraints[wheelIndex];
    hingeConstraint.enableMotor();
    hingeConstraint.motorTargetVelocity = value;
  }
  /**
   * Set the target rotational speed of the hinge constraint.
   */


  disableMotor(wheelIndex) {
    const hingeConstraint = this.constraints[wheelIndex];
    hingeConstraint.disableMotor();
  }
  /**
   * Set the wheel force to apply on one of the wheels each time step
   */


  setWheelForce(value, wheelIndex) {
    this.wheelForces[wheelIndex] = value;
  }
  /**
   * Apply a torque on one of the wheels.
   */


  applyWheelForce(value, wheelIndex) {
    const axis = this.wheelAxes[wheelIndex];
    const wheelBody = this.wheelBodies[wheelIndex];
    const bodyTorque = wheelBody.torque;
    axis.scale(value, torque);
    wheelBody.vectorToWorldFrame(torque, torque);
    bodyTorque.vadd(torque, bodyTorque);
  }
  /**
   * Add the vehicle including its constraints to the world.
   */


  addToWorld(world) {
    const constraints = this.constraints;
    const bodies = this.wheelBodies.concat([this.chassisBody]);

    for (let i = 0; i < bodies.length; i++) {
      world.addBody(bodies[i]);
    }

    for (let i = 0; i < constraints.length; i++) {
      world.addConstraint(constraints[i]);
    }

    world.addEventListener('preStep', this._update.bind(this));
  }

  _update() {
    const wheelForces = this.wheelForces;

    for (let i = 0; i < wheelForces.length; i++) {
      this.applyWheelForce(wheelForces[i], i);
    }
  }
  /**
   * Remove the vehicle including its constraints from the world.
   */


  removeFromWorld(world) {
    const constraints = this.constraints;
    const bodies = this.wheelBodies.concat([this.chassisBody]);

    for (let i = 0; i < bodies.length; i++) {
      world.removeBody(bodies[i]);
    }

    for (let i = 0; i < constraints.length; i++) {
      world.removeConstraint(constraints[i]);
    }
  }
  /**
   * Get current rotational velocity of a wheel
   */


  getWheelSpeed(wheelIndex) {
    const axis = this.wheelAxes[wheelIndex];
    const wheelBody = this.wheelBodies[wheelIndex];
    const w = wheelBody.angularVelocity;
    this.chassisBody.vectorToWorldFrame(axis, worldAxis);
    return w.dot(worldAxis);
  }

}
const torque = new Vec3();
const worldAxis = new Vec3();

/**
 * Smoothed-particle hydrodynamics system
 * @todo Make parameters customizable in the constructor
 */
class SPHSystem {
  /**
   * The particles array.
   */

  /**
   * Density of the system (kg/m3).
   * @default 1
   */

  /**
   * Distance below which two particles are considered to be neighbors.
   * It should be adjusted so there are about 15-20 neighbor particles within this radius.
   * @default 1
   */

  /**
   * @default 1
   */

  /**
   * Viscosity of the system.
   * @default 0.01
   */

  /**
   * @default 0.000001
   */
  constructor() {
    this.particles = [];
    this.density = 1;
    this.smoothingRadius = 1;
    this.speedOfSound = 1;
    this.viscosity = 0.01;
    this.eps = 0.000001; // Stuff Computed per particle

    this.pressures = [];
    this.densities = [];
    this.neighbors = [];
  }
  /**
   * Add a particle to the system.
   */


  add(particle) {
    this.particles.push(particle);

    if (this.neighbors.length < this.particles.length) {
      this.neighbors.push([]);
    }
  }
  /**
   * Remove a particle from the system.
   */


  remove(particle) {
    const idx = this.particles.indexOf(particle);

    if (idx !== -1) {
      this.particles.splice(idx, 1);

      if (this.neighbors.length > this.particles.length) {
        this.neighbors.pop();
      }
    }
  }
  /**
   * Get neighbors within smoothing volume, save in the array neighbors
   */


  getNeighbors(particle, neighbors) {
    const N = this.particles.length;
    const id = particle.id;
    const R2 = this.smoothingRadius * this.smoothingRadius;
    const dist = SPHSystem_getNeighbors_dist;

    for (let i = 0; i !== N; i++) {
      const p = this.particles[i];
      p.position.vsub(particle.position, dist);

      if (id !== p.id && dist.lengthSquared() < R2) {
        neighbors.push(p);
      }
    }
  }

  update() {
    const N = this.particles.length;
    const dist = SPHSystem_update_dist;
    const cs = this.speedOfSound;
    const eps = this.eps;

    for (let i = 0; i !== N; i++) {
      const p = this.particles[i]; // Current particle

      const neighbors = this.neighbors[i]; // Get neighbors

      neighbors.length = 0;
      this.getNeighbors(p, neighbors);
      neighbors.push(this.particles[i]); // Add current too

      const numNeighbors = neighbors.length; // Accumulate density for the particle

      let sum = 0.0;

      for (let j = 0; j !== numNeighbors; j++) {
        //printf("Current particle has position %f %f %f\n",objects[id].pos.x(),objects[id].pos.y(),objects[id].pos.z());
        p.position.vsub(neighbors[j].position, dist);
        const len = dist.length();
        const weight = this.w(len);
        sum += neighbors[j].mass * weight;
      } // Save


      this.densities[i] = sum;
      this.pressures[i] = cs * cs * (this.densities[i] - this.density);
    } // Add forces
    // Sum to these accelerations


    const a_pressure = SPHSystem_update_a_pressure;
    const a_visc = SPHSystem_update_a_visc;
    const gradW = SPHSystem_update_gradW;
    const r_vec = SPHSystem_update_r_vec;
    const u = SPHSystem_update_u;

    for (let i = 0; i !== N; i++) {
      const particle = this.particles[i];
      a_pressure.set(0, 0, 0);
      a_visc.set(0, 0, 0); // Init vars

      let Pij;
      let nabla;

      const neighbors = this.neighbors[i];
      const numNeighbors = neighbors.length; //printf("Neighbors: ");

      for (let j = 0; j !== numNeighbors; j++) {
        const neighbor = neighbors[j]; //printf("%d ",nj);
        // Get r once for all..

        particle.position.vsub(neighbor.position, r_vec);
        const r = r_vec.length(); // Pressure contribution

        Pij = -neighbor.mass * (this.pressures[i] / (this.densities[i] * this.densities[i] + eps) + this.pressures[j] / (this.densities[j] * this.densities[j] + eps));
        this.gradw(r_vec, gradW); // Add to pressure acceleration

        gradW.scale(Pij, gradW);
        a_pressure.vadd(gradW, a_pressure); // Viscosity contribution

        neighbor.velocity.vsub(particle.velocity, u);
        u.scale(1.0 / (0.0001 + this.densities[i] * this.densities[j]) * this.viscosity * neighbor.mass, u);
        nabla = this.nablaw(r);
        u.scale(nabla, u); // Add to viscosity acceleration

        a_visc.vadd(u, a_visc);
      } // Calculate force


      a_visc.scale(particle.mass, a_visc);
      a_pressure.scale(particle.mass, a_pressure); // Add force to particles

      particle.force.vadd(a_visc, particle.force);
      particle.force.vadd(a_pressure, particle.force);
    }
  } // Calculate the weight using the W(r) weightfunction


  w(r) {
    // 315
    const h = this.smoothingRadius;
    return 315.0 / (64.0 * Math.PI * h ** 9) * (h * h - r * r) ** 3;
  } // calculate gradient of the weight function


  gradw(rVec, resultVec) {
    const r = rVec.length();
    const h = this.smoothingRadius;
    rVec.scale(945.0 / (32.0 * Math.PI * h ** 9) * (h * h - r * r) ** 2, resultVec);
  } // Calculate nabla(W)


  nablaw(r) {
    const h = this.smoothingRadius;
    const nabla = 945.0 / (32.0 * Math.PI * h ** 9) * (h * h - r * r) * (7 * r * r - 3 * h * h);
    return nabla;
  }

}
const SPHSystem_getNeighbors_dist = new Vec3(); // Temp vectors for calculation

const SPHSystem_update_dist = new Vec3(); // Relative velocity

const SPHSystem_update_a_pressure = new Vec3();
const SPHSystem_update_a_visc = new Vec3();
const SPHSystem_update_gradW = new Vec3();
const SPHSystem_update_r_vec = new Vec3();
const SPHSystem_update_u = new Vec3();

/**
 * Cylinder class.
 * @example
 *     const radiusTop = 0.5
 *     const radiusBottom = 0.5
 *     const height = 2
 *     const numSegments = 12
 *     const cylinderShape = new CANNON.Cylinder(radiusTop, radiusBottom, height, numSegments)
 *     const cylinderBody = new CANNON.Body({ mass: 1, shape: cylinderShape })
 *     world.addBody(cylinderBody)
 */

class Cylinder extends ConvexPolyhedron {
  /** The radius of the top of the Cylinder. */

  /** The radius of the bottom of the Cylinder. */

  /** The height of the Cylinder. */

  /** The number of segments to build the cylinder out of. */

  /**
   * @param radiusTop The radius of the top of the Cylinder.
   * @param radiusBottom The radius of the bottom of the Cylinder.
   * @param height The height of the Cylinder.
   * @param numSegments The number of segments to build the cylinder out of.
   */
  constructor(radiusTop, radiusBottom, height, numSegments) {
    if (radiusTop === void 0) {
      radiusTop = 1;
    }

    if (radiusBottom === void 0) {
      radiusBottom = 1;
    }

    if (height === void 0) {
      height = 1;
    }

    if (numSegments === void 0) {
      numSegments = 8;
    }

    if (radiusTop < 0) {
      throw new Error('The cylinder radiusTop cannot be negative.');
    }

    if (radiusBottom < 0) {
      throw new Error('The cylinder radiusBottom cannot be negative.');
    }

    const N = numSegments;
    const vertices = [];
    const axes = [];
    const faces = [];
    const bottomface = [];
    const topface = [];
    const cos = Math.cos;
    const sin = Math.sin; // First bottom point

    vertices.push(new Vec3(-radiusBottom * sin(0), -height * 0.5, radiusBottom * cos(0)));
    bottomface.push(0); // First top point

    vertices.push(new Vec3(-radiusTop * sin(0), height * 0.5, radiusTop * cos(0)));
    topface.push(1);

    for (let i = 0; i < N; i++) {
      const theta = 2 * Math.PI / N * (i + 1);
      const thetaN = 2 * Math.PI / N * (i + 0.5);

      if (i < N - 1) {
        // Bottom
        vertices.push(new Vec3(-radiusBottom * sin(theta), -height * 0.5, radiusBottom * cos(theta)));
        bottomface.push(2 * i + 2); // Top

        vertices.push(new Vec3(-radiusTop * sin(theta), height * 0.5, radiusTop * cos(theta)));
        topface.push(2 * i + 3); // Face

        faces.push([2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2]);
      } else {
        faces.push([2 * i, 2 * i + 1, 1, 0]); // Connect
      } // Axis: we can cut off half of them if we have even number of segments


      if (N % 2 === 1 || i < N / 2) {
        axes.push(new Vec3(-sin(thetaN), 0, cos(thetaN)));
      }
    }

    faces.push(bottomface);
    axes.push(new Vec3(0, 1, 0)); // Reorder top face

    const temp = [];

    for (let i = 0; i < topface.length; i++) {
      temp.push(topface[topface.length - i - 1]);
    }

    faces.push(temp);
    super({
      vertices,
      faces,
      axes
    });
    this.type = Shape.types.CYLINDER;
    this.radiusTop = radiusTop;
    this.radiusBottom = radiusBottom;
    this.height = height;
    this.numSegments = numSegments;
  }

}

/**
 * Particle shape.
 * @example
 *     const particleShape = new CANNON.Particle()
 *     const particleBody = new CANNON.Body({ mass: 1, shape: particleShape })
 *     world.addBody(particleBody)
 */
class Particle extends Shape {
  constructor() {
    super({
      type: Shape.types.PARTICLE
    });
  }
  /**
   * calculateLocalInertia
   */


  calculateLocalInertia(mass, target) {
    if (target === void 0) {
      target = new Vec3();
    }

    target.set(0, 0, 0);
    return target;
  }

  volume() {
    return 0;
  }

  updateBoundingSphereRadius() {
    this.boundingSphereRadius = 0;
  }

  calculateWorldAABB(pos, quat, min, max) {
    // Get each axis max
    min.copy(pos);
    max.copy(pos);
  }

}

/**
 * A plane, facing in the Z direction. The plane has its surface at z=0 and everything below z=0 is assumed to be solid plane. To make the plane face in some other direction than z, you must put it inside a Body and rotate that body. See the demos.
 * @example
 *     const planeShape = new CANNON.Plane()
 *     const planeBody = new CANNON.Body({ mass: 0, shape:  planeShape })
 *     planeBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0) // make it face up
 *     world.addBody(planeBody)
 */
class Plane extends Shape {
  /** worldNormal */

  /** worldNormalNeedsUpdate */
  constructor() {
    super({
      type: Shape.types.PLANE
    }); // World oriented normal

    this.worldNormal = new Vec3();
    this.worldNormalNeedsUpdate = true;
    this.boundingSphereRadius = Number.MAX_VALUE;
  }
  /** computeWorldNormal */


  computeWorldNormal(quat) {
    const n = this.worldNormal;
    n.set(0, 0, 1);
    quat.vmult(n, n);
    this.worldNormalNeedsUpdate = false;
  }

  calculateLocalInertia(mass, target) {
    if (target === void 0) {
      target = new Vec3();
    }

    return target;
  }

  volume() {
    return (// The plane is infinite...
      Number.MAX_VALUE
    );
  }

  calculateWorldAABB(pos, quat, min, max) {
    // The plane AABB is infinite, except if the normal is pointing along any axis
    tempNormal.set(0, 0, 1); // Default plane normal is z

    quat.vmult(tempNormal, tempNormal);
    const maxVal = Number.MAX_VALUE;
    min.set(-maxVal, -maxVal, -maxVal);
    max.set(maxVal, maxVal, maxVal);

    if (tempNormal.x === 1) {
      max.x = pos.x;
    } else if (tempNormal.x === -1) {
      min.x = pos.x;
    }

    if (tempNormal.y === 1) {
      max.y = pos.y;
    } else if (tempNormal.y === -1) {
      min.y = pos.y;
    }

    if (tempNormal.z === 1) {
      max.z = pos.z;
    } else if (tempNormal.z === -1) {
      min.z = pos.z;
    }
  }

  updateBoundingSphereRadius() {
    this.boundingSphereRadius = Number.MAX_VALUE;
  }

}
const tempNormal = new Vec3();

/**
 * Heightfield shape class. Height data is given as an array. These data points are spread out evenly with a given distance.
 * @todo Should be possible to use along all axes, not just y
 * @todo should be possible to scale along all axes
 * @todo Refactor elementSize to elementSizeX and elementSizeY
 *
 * @example
 *     // Generate some height data (y-values).
 *     const data = []
 *     for (let i = 0; i < 1000; i++) {
 *         const y = 0.5 * Math.cos(0.2 * i)
 *         data.push(y)
 *     }
 *
 *     // Create the heightfield shape
 *     const heightfieldShape = new CANNON.Heightfield(data, {
 *         elementSize: 1 // Distance between the data points in X and Y directions
 *     })
 *     const heightfieldBody = new CANNON.Body({ shape: heightfieldShape })
 *     world.addBody(heightfieldBody)
 */
class Heightfield extends Shape {
  /**
   * An array of numbers, or height values, that are spread out along the x axis.
   */

  /**
   * Max value of the data points in the data array.
   */

  /**
   * Minimum value of the data points in the data array.
   */

  /**
   * World spacing between the data points in X and Y direction.
   * @todo elementSizeX and Y
   * @default 1
   */

  /**
   * @default true
   */

  /**
   * @param data An array of numbers, or height values, that are spread out along the x axis.
   */
  constructor(data, options) {
    if (options === void 0) {
      options = {};
    }

    options = Utils.defaults(options, {
      maxValue: null,
      minValue: null,
      elementSize: 1
    });
    super({
      type: Shape.types.HEIGHTFIELD
    });
    this.data = data;
    this.maxValue = options.maxValue;
    this.minValue = options.minValue;
    this.elementSize = options.elementSize;

    if (options.minValue === null) {
      this.updateMinValue();
    }

    if (options.maxValue === null) {
      this.updateMaxValue();
    }

    this.cacheEnabled = true;
    this.pillarConvex = new ConvexPolyhedron();
    this.pillarOffset = new Vec3();
    this.updateBoundingSphereRadius(); // "i_j_isUpper" => { convex: ..., offset: ... }
    // for example:
    // _cachedPillars["0_2_1"]

    this._cachedPillars = {};
  }
  /**
   * Call whenever you change the data array.
   */


  update() {
    this._cachedPillars = {};
  }
  /**
   * Update the `minValue` property
   */


  updateMinValue() {
    const data = this.data;
    let minValue = data[0][0];

    for (let i = 0; i !== data.length; i++) {
      for (let j = 0; j !== data[i].length; j++) {
        const v = data[i][j];

        if (v < minValue) {
          minValue = v;
        }
      }
    }

    this.minValue = minValue;
  }
  /**
   * Update the `maxValue` property
   */


  updateMaxValue() {
    const data = this.data;
    let maxValue = data[0][0];

    for (let i = 0; i !== data.length; i++) {
      for (let j = 0; j !== data[i].length; j++) {
        const v = data[i][j];

        if (v > maxValue) {
          maxValue = v;
        }
      }
    }

    this.maxValue = maxValue;
  }
  /**
   * Set the height value at an index. Don't forget to update maxValue and minValue after you're done.
   */


  setHeightValueAtIndex(xi, yi, value) {
    const data = this.data;
    data[xi][yi] = value; // Invalidate cache

    this.clearCachedConvexTrianglePillar(xi, yi, false);

    if (xi > 0) {
      this.clearCachedConvexTrianglePillar(xi - 1, yi, true);
      this.clearCachedConvexTrianglePillar(xi - 1, yi, false);
    }

    if (yi > 0) {
      this.clearCachedConvexTrianglePillar(xi, yi - 1, true);
      this.clearCachedConvexTrianglePillar(xi, yi - 1, false);
    }

    if (yi > 0 && xi > 0) {
      this.clearCachedConvexTrianglePillar(xi - 1, yi - 1, true);
    }
  }
  /**
   * Get max/min in a rectangle in the matrix data
   * @param result An array to store the results in.
   * @return The result array, if it was passed in. Minimum will be at position 0 and max at 1.
   */


  getRectMinMax(iMinX, iMinY, iMaxX, iMaxY, result) {
    if (result === void 0) {
      result = [];
    }

    // Get max and min of the data
    const data = this.data; // Set first value

    let max = this.minValue;

    for (let i = iMinX; i <= iMaxX; i++) {
      for (let j = iMinY; j <= iMaxY; j++) {
        const height = data[i][j];

        if (height > max) {
          max = height;
        }
      }
    }

    result[0] = this.minValue;
    result[1] = max;
  }
  /**
   * Get the index of a local position on the heightfield. The indexes indicate the rectangles, so if your terrain is made of N x N height data points, you will have rectangle indexes ranging from 0 to N-1.
   * @param result Two-element array
   * @param clamp If the position should be clamped to the heightfield edge.
   */


  getIndexOfPosition(x, y, result, clamp) {
    // Get the index of the data points to test against
    const w = this.elementSize;
    const data = this.data;
    let xi = Math.floor(x / w);
    let yi = Math.floor(y / w);
    result[0] = xi;
    result[1] = yi;

    if (clamp) {
      // Clamp index to edges
      if (xi < 0) {
        xi = 0;
      }

      if (yi < 0) {
        yi = 0;
      }

      if (xi >= data.length - 1) {
        xi = data.length - 1;
      }

      if (yi >= data[0].length - 1) {
        yi = data[0].length - 1;
      }
    } // Bail out if we are out of the terrain


    if (xi < 0 || yi < 0 || xi >= data.length - 1 || yi >= data[0].length - 1) {
      return false;
    }

    return true;
  }

  getTriangleAt(x, y, edgeClamp, a, b, c) {
    const idx = getHeightAt_idx;
    this.getIndexOfPosition(x, y, idx, edgeClamp);
    let xi = idx[0];
    let yi = idx[1];
    const data = this.data;

    if (edgeClamp) {
      xi = Math.min(data.length - 2, Math.max(0, xi));
      yi = Math.min(data[0].length - 2, Math.max(0, yi));
    }

    const elementSize = this.elementSize;
    const lowerDist2 = (x / elementSize - xi) ** 2 + (y / elementSize - yi) ** 2;
    const upperDist2 = (x / elementSize - (xi + 1)) ** 2 + (y / elementSize - (yi + 1)) ** 2;
    const upper = lowerDist2 > upperDist2;
    this.getTriangle(xi, yi, upper, a, b, c);
    return upper;
  }

  getNormalAt(x, y, edgeClamp, result) {
    const a = getNormalAt_a;
    const b = getNormalAt_b;
    const c = getNormalAt_c;
    const e0 = getNormalAt_e0;
    const e1 = getNormalAt_e1;
    this.getTriangleAt(x, y, edgeClamp, a, b, c);
    b.vsub(a, e0);
    c.vsub(a, e1);
    e0.cross(e1, result);
    result.normalize();
  }
  /**
   * Get an AABB of a square in the heightfield
   * @param xi
   * @param yi
   * @param result
   */


  getAabbAtIndex(xi, yi, _ref) {
    let {
      lowerBound,
      upperBound
    } = _ref;
    const data = this.data;
    const elementSize = this.elementSize;
    lowerBound.set(xi * elementSize, yi * elementSize, data[xi][yi]);
    upperBound.set((xi + 1) * elementSize, (yi + 1) * elementSize, data[xi + 1][yi + 1]);
  }
  /**
   * Get the height in the heightfield at a given position
   */


  getHeightAt(x, y, edgeClamp) {
    const data = this.data;
    const a = getHeightAt_a;
    const b = getHeightAt_b;
    const c = getHeightAt_c;
    const idx = getHeightAt_idx;
    this.getIndexOfPosition(x, y, idx, edgeClamp);
    let xi = idx[0];
    let yi = idx[1];

    if (edgeClamp) {
      xi = Math.min(data.length - 2, Math.max(0, xi));
      yi = Math.min(data[0].length - 2, Math.max(0, yi));
    }

    const upper = this.getTriangleAt(x, y, edgeClamp, a, b, c);
    barycentricWeights(x, y, a.x, a.y, b.x, b.y, c.x, c.y, getHeightAt_weights);
    const w = getHeightAt_weights;

    if (upper) {
      // Top triangle verts
      return data[xi + 1][yi + 1] * w.x + data[xi][yi + 1] * w.y + data[xi + 1][yi] * w.z;
    } else {
      // Top triangle verts
      return data[xi][yi] * w.x + data[xi + 1][yi] * w.y + data[xi][yi + 1] * w.z;
    }
  }

  getCacheConvexTrianglePillarKey(xi, yi, getUpperTriangle) {
    return `${xi}_${yi}_${getUpperTriangle ? 1 : 0}`;
  }

  getCachedConvexTrianglePillar(xi, yi, getUpperTriangle) {
    return this._cachedPillars[this.getCacheConvexTrianglePillarKey(xi, yi, getUpperTriangle)];
  }

  setCachedConvexTrianglePillar(xi, yi, getUpperTriangle, convex, offset) {
    this._cachedPillars[this.getCacheConvexTrianglePillarKey(xi, yi, getUpperTriangle)] = {
      convex,
      offset
    };
  }

  clearCachedConvexTrianglePillar(xi, yi, getUpperTriangle) {
    delete this._cachedPillars[this.getCacheConvexTrianglePillarKey(xi, yi, getUpperTriangle)];
  }
  /**
   * Get a triangle from the heightfield
   */


  getTriangle(xi, yi, upper, a, b, c) {
    const data = this.data;
    const elementSize = this.elementSize;

    if (upper) {
      // Top triangle verts
      a.set((xi + 1) * elementSize, (yi + 1) * elementSize, data[xi + 1][yi + 1]);
      b.set(xi * elementSize, (yi + 1) * elementSize, data[xi][yi + 1]);
      c.set((xi + 1) * elementSize, yi * elementSize, data[xi + 1][yi]);
    } else {
      // Top triangle verts
      a.set(xi * elementSize, yi * elementSize, data[xi][yi]);
      b.set((xi + 1) * elementSize, yi * elementSize, data[xi + 1][yi]);
      c.set(xi * elementSize, (yi + 1) * elementSize, data[xi][yi + 1]);
    }
  }
  /**
   * Get a triangle in the terrain in the form of a triangular convex shape.
   */


  getConvexTrianglePillar(xi, yi, getUpperTriangle) {
    let result = this.pillarConvex;
    let offsetResult = this.pillarOffset;

    if (this.cacheEnabled) {
      const data = this.getCachedConvexTrianglePillar(xi, yi, getUpperTriangle);

      if (data) {
        this.pillarConvex = data.convex;
        this.pillarOffset = data.offset;
        return;
      }

      result = new ConvexPolyhedron();
      offsetResult = new Vec3();
      this.pillarConvex = result;
      this.pillarOffset = offsetResult;
    }

    const data = this.data;
    const elementSize = this.elementSize;
    const faces = result.faces; // Reuse verts if possible

    result.vertices.length = 6;

    for (let i = 0; i < 6; i++) {
      if (!result.vertices[i]) {
        result.vertices[i] = new Vec3();
      }
    } // Reuse faces if possible


    faces.length = 5;

    for (let i = 0; i < 5; i++) {
      if (!faces[i]) {
        faces[i] = [];
      }
    }

    const verts = result.vertices;
    const h = (Math.min(data[xi][yi], data[xi + 1][yi], data[xi][yi + 1], data[xi + 1][yi + 1]) - this.minValue) / 2 + this.minValue;

    if (!getUpperTriangle) {
      // Center of the triangle pillar - all polygons are given relative to this one
      offsetResult.set((xi + 0.25) * elementSize, // sort of center of a triangle
      (yi + 0.25) * elementSize, h // vertical center
      ); // Top triangle verts

      verts[0].set(-0.25 * elementSize, -0.25 * elementSize, data[xi][yi] - h);
      verts[1].set(0.75 * elementSize, -0.25 * elementSize, data[xi + 1][yi] - h);
      verts[2].set(-0.25 * elementSize, 0.75 * elementSize, data[xi][yi + 1] - h); // bottom triangle verts

      verts[3].set(-0.25 * elementSize, -0.25 * elementSize, -Math.abs(h) - 1);
      verts[4].set(0.75 * elementSize, -0.25 * elementSize, -Math.abs(h) - 1);
      verts[5].set(-0.25 * elementSize, 0.75 * elementSize, -Math.abs(h) - 1); // top triangle

      faces[0][0] = 0;
      faces[0][1] = 1;
      faces[0][2] = 2; // bottom triangle

      faces[1][0] = 5;
      faces[1][1] = 4;
      faces[1][2] = 3; // -x facing quad

      faces[2][0] = 0;
      faces[2][1] = 2;
      faces[2][2] = 5;
      faces[2][3] = 3; // -y facing quad

      faces[3][0] = 1;
      faces[3][1] = 0;
      faces[3][2] = 3;
      faces[3][3] = 4; // +xy facing quad

      faces[4][0] = 4;
      faces[4][1] = 5;
      faces[4][2] = 2;
      faces[4][3] = 1;
    } else {
      // Center of the triangle pillar - all polygons are given relative to this one
      offsetResult.set((xi + 0.75) * elementSize, // sort of center of a triangle
      (yi + 0.75) * elementSize, h // vertical center
      ); // Top triangle verts

      verts[0].set(0.25 * elementSize, 0.25 * elementSize, data[xi + 1][yi + 1] - h);
      verts[1].set(-0.75 * elementSize, 0.25 * elementSize, data[xi][yi + 1] - h);
      verts[2].set(0.25 * elementSize, -0.75 * elementSize, data[xi + 1][yi] - h); // bottom triangle verts

      verts[3].set(0.25 * elementSize, 0.25 * elementSize, -Math.abs(h) - 1);
      verts[4].set(-0.75 * elementSize, 0.25 * elementSize, -Math.abs(h) - 1);
      verts[5].set(0.25 * elementSize, -0.75 * elementSize, -Math.abs(h) - 1); // Top triangle

      faces[0][0] = 0;
      faces[0][1] = 1;
      faces[0][2] = 2; // bottom triangle

      faces[1][0] = 5;
      faces[1][1] = 4;
      faces[1][2] = 3; // +x facing quad

      faces[2][0] = 2;
      faces[2][1] = 5;
      faces[2][2] = 3;
      faces[2][3] = 0; // +y facing quad

      faces[3][0] = 3;
      faces[3][1] = 4;
      faces[3][2] = 1;
      faces[3][3] = 0; // -xy facing quad

      faces[4][0] = 1;
      faces[4][1] = 4;
      faces[4][2] = 5;
      faces[4][3] = 2;
    }

    result.computeNormals();
    result.computeEdges();
    result.updateBoundingSphereRadius();
    this.setCachedConvexTrianglePillar(xi, yi, getUpperTriangle, result, offsetResult);
  }

  calculateLocalInertia(mass, target) {
    if (target === void 0) {
      target = new Vec3();
    }

    target.set(0, 0, 0);
    return target;
  }

  volume() {
    return (// The terrain is infinite
      Number.MAX_VALUE
    );
  }

  calculateWorldAABB(pos, quat, min, max) {
    /** @TODO do it properly */
    min.set(-Number.MAX_VALUE, -Number.MAX_VALUE, -Number.MAX_VALUE);
    max.set(Number.MAX_VALUE, Number.MAX_VALUE, Number.MAX_VALUE);
  }

  updateBoundingSphereRadius() {
    // Use the bounding box of the min/max values
    const data = this.data;
    const s = this.elementSize;
    this.boundingSphereRadius = new Vec3(data.length * s, data[0].length * s, Math.max(Math.abs(this.maxValue), Math.abs(this.minValue))).length();
  }
  /**
   * Sets the height values from an image. Currently only supported in browser.
   */


  setHeightsFromImage(image, scale) {
    const {
      x,
      z,
      y
    } = scale;
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0);
    const imageData = context.getImageData(0, 0, image.width, image.height);
    const matrix = this.data;
    matrix.length = 0;
    this.elementSize = Math.abs(x) / imageData.width;

    for (let i = 0; i < imageData.height; i++) {
      const row = [];

      for (let j = 0; j < imageData.width; j++) {
        const a = imageData.data[(i * imageData.height + j) * 4];
        const b = imageData.data[(i * imageData.height + j) * 4 + 1];
        const c = imageData.data[(i * imageData.height + j) * 4 + 2];
        const height = (a + b + c) / 4 / 255 * z;

        if (x < 0) {
          row.push(height);
        } else {
          row.unshift(height);
        }
      }

      if (y < 0) {
        matrix.unshift(row);
      } else {
        matrix.push(row);
      }
    }

    this.updateMaxValue();
    this.updateMinValue();
    this.update();
  }

}
const getHeightAt_idx = [];
const getHeightAt_weights = new Vec3();
const getHeightAt_a = new Vec3();
const getHeightAt_b = new Vec3();
const getHeightAt_c = new Vec3();
const getNormalAt_a = new Vec3();
const getNormalAt_b = new Vec3();
const getNormalAt_c = new Vec3();
const getNormalAt_e0 = new Vec3();
const getNormalAt_e1 = new Vec3(); // from https://en.wikipedia.org/wiki/Barycentric_coordinate_system

function barycentricWeights(x, y, ax, ay, bx, by, cx, cy, result) {
  result.x = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / ((by - cy) * (ax - cx) + (cx - bx) * (ay - cy));
  result.y = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / ((by - cy) * (ax - cx) + (cx - bx) * (ay - cy));
  result.z = 1 - result.x - result.y;
}

/**
 * OctreeNode
 */
class OctreeNode {
  /** The root node */

  /** Boundary of this node */

  /** Contained data at the current node level */

  /** Children to this node */
  constructor(options) {
    if (options === void 0) {
      options = {};
    }

    this.root = options.root || null;
    this.aabb = options.aabb ? options.aabb.clone() : new AABB();
    this.data = [];
    this.children = [];
  }
  /**
   * reset
   */


  reset() {
    this.children.length = this.data.length = 0;
  }
  /**
   * Insert data into this node
   * @return True if successful, otherwise false
   */


  insert(aabb, elementData, level) {
    if (level === void 0) {
      level = 0;
    }

    const nodeData = this.data; // Ignore objects that do not belong in this node

    if (!this.aabb.contains(aabb)) {
      return false; // object cannot be added
    }

    const children = this.children;
    const maxDepth = this.maxDepth || this.root.maxDepth;

    if (level < maxDepth) {
      // Subdivide if there are no children yet
      let subdivided = false;

      if (!children.length) {
        this.subdivide();
        subdivided = true;
      } // add to whichever node will accept it


      for (let i = 0; i !== 8; i++) {
        if (children[i].insert(aabb, elementData, level + 1)) {
          return true;
        }
      }

      if (subdivided) {
        // No children accepted! Might as well just remove em since they contain none
        children.length = 0;
      }
    } // Too deep, or children didnt want it. add it in current node


    nodeData.push(elementData);
    return true;
  }
  /**
   * Create 8 equally sized children nodes and put them in the `children` array.
   */


  subdivide() {
    const aabb = this.aabb;
    const l = aabb.lowerBound;
    const u = aabb.upperBound;
    const children = this.children;
    children.push(new OctreeNode({
      aabb: new AABB({
        lowerBound: new Vec3(0, 0, 0)
      })
    }), new OctreeNode({
      aabb: new AABB({
        lowerBound: new Vec3(1, 0, 0)
      })
    }), new OctreeNode({
      aabb: new AABB({
        lowerBound: new Vec3(1, 1, 0)
      })
    }), new OctreeNode({
      aabb: new AABB({
        lowerBound: new Vec3(1, 1, 1)
      })
    }), new OctreeNode({
      aabb: new AABB({
        lowerBound: new Vec3(0, 1, 1)
      })
    }), new OctreeNode({
      aabb: new AABB({
        lowerBound: new Vec3(0, 0, 1)
      })
    }), new OctreeNode({
      aabb: new AABB({
        lowerBound: new Vec3(1, 0, 1)
      })
    }), new OctreeNode({
      aabb: new AABB({
        lowerBound: new Vec3(0, 1, 0)
      })
    }));
    u.vsub(l, halfDiagonal);
    halfDiagonal.scale(0.5, halfDiagonal);
    const root = this.root || this;

    for (let i = 0; i !== 8; i++) {
      const child = children[i]; // Set current node as root

      child.root = root; // Compute bounds

      const lowerBound = child.aabb.lowerBound;
      lowerBound.x *= halfDiagonal.x;
      lowerBound.y *= halfDiagonal.y;
      lowerBound.z *= halfDiagonal.z;
      lowerBound.vadd(l, lowerBound); // Upper bound is always lower bound + halfDiagonal

      lowerBound.vadd(halfDiagonal, child.aabb.upperBound);
    }
  }
  /**
   * Get all data, potentially within an AABB
   * @return The "result" object
   */


  aabbQuery(aabb, result) {
    this.data; // abort if the range does not intersect this node
    // if (!this.aabb.overlaps(aabb)){
    //     return result;
    // }
    // Add objects at this level
    // Array.prototype.push.apply(result, nodeData);
    // Add child data
    // @todo unwrap recursion into a queue / loop, that's faster in JS

    this.children; // for (let i = 0, N = this.children.length; i !== N; i++) {
    //     children[i].aabbQuery(aabb, result);
    // }

    const queue = [this];

    while (queue.length) {
      const node = queue.pop();

      if (node.aabb.overlaps(aabb)) {
        Array.prototype.push.apply(result, node.data);
      }

      Array.prototype.push.apply(queue, node.children);
    }

    return result;
  }
  /**
   * Get all data, potentially intersected by a ray.
   * @return The "result" object
   */


  rayQuery(ray, treeTransform, result) {
    // Use aabb query for now.

    /** @todo implement real ray query which needs less lookups */
    ray.getAABB(tmpAABB);
    tmpAABB.toLocalFrame(treeTransform, tmpAABB);
    this.aabbQuery(tmpAABB, result);
    return result;
  }
  /**
   * removeEmptyNodes
   */


  removeEmptyNodes() {
    for (let i = this.children.length - 1; i >= 0; i--) {
      this.children[i].removeEmptyNodes();

      if (!this.children[i].children.length && !this.children[i].data.length) {
        this.children.splice(i, 1);
      }
    }
  }

}
/**
 * Octree
 */


class Octree extends OctreeNode {
  /**
   * Maximum subdivision depth
   * @default 8
   */

  /**
   * @param aabb The total AABB of the tree
   */
  constructor(aabb, options) {
    if (options === void 0) {
      options = {};
    }

    super({
      root: null,
      aabb
    });
    this.maxDepth = typeof options.maxDepth !== 'undefined' ? options.maxDepth : 8;
  }

}
const halfDiagonal = new Vec3();
const tmpAABB = new AABB();

/**
 * Trimesh.
 * @example
 *     // How to make a mesh with a single triangle
 *     const vertices = [
 *         0, 0, 0, // vertex 0
 *         1, 0, 0, // vertex 1
 *         0, 1, 0  // vertex 2
 *     ]
 *     const indices = [
 *         0, 1, 2  // triangle 0
 *     ]
 *     const trimeshShape = new CANNON.Trimesh(vertices, indices)
 */
class Trimesh extends Shape {
  /**
   * vertices
   */

  /**
   * Array of integers, indicating which vertices each triangle consists of. The length of this array is thus 3 times the number of triangles.
   */

  /**
   * The normals data.
   */

  /**
   * The local AABB of the mesh.
   */

  /**
   * References to vertex pairs, making up all unique edges in the trimesh.
   */

  /**
   * Local scaling of the mesh. Use .setScale() to set it.
   */

  /**
   * The indexed triangles. Use .updateTree() to update it.
   */
  constructor(vertices, indices) {
    super({
      type: Shape.types.TRIMESH
    });
    this.vertices = new Float32Array(vertices);
    this.indices = new Int16Array(indices);
    this.normals = new Float32Array(indices.length);
    this.aabb = new AABB();
    this.edges = null;
    this.scale = new Vec3(1, 1, 1);
    this.tree = new Octree();
    this.updateEdges();
    this.updateNormals();
    this.updateAABB();
    this.updateBoundingSphereRadius();
    this.updateTree();
  }
  /**
   * updateTree
   */


  updateTree() {
    const tree = this.tree;
    tree.reset();
    tree.aabb.copy(this.aabb);
    const scale = this.scale; // The local mesh AABB is scaled, but the octree AABB should be unscaled

    tree.aabb.lowerBound.x *= 1 / scale.x;
    tree.aabb.lowerBound.y *= 1 / scale.y;
    tree.aabb.lowerBound.z *= 1 / scale.z;
    tree.aabb.upperBound.x *= 1 / scale.x;
    tree.aabb.upperBound.y *= 1 / scale.y;
    tree.aabb.upperBound.z *= 1 / scale.z; // Insert all triangles

    const triangleAABB = new AABB();
    const a = new Vec3();
    const b = new Vec3();
    const c = new Vec3();
    const points = [a, b, c];

    for (let i = 0; i < this.indices.length / 3; i++) {
      //this.getTriangleVertices(i, a, b, c);
      // Get unscaled triangle verts
      const i3 = i * 3;

      this._getUnscaledVertex(this.indices[i3], a);

      this._getUnscaledVertex(this.indices[i3 + 1], b);

      this._getUnscaledVertex(this.indices[i3 + 2], c);

      triangleAABB.setFromPoints(points);
      tree.insert(triangleAABB, i);
    }

    tree.removeEmptyNodes();
  }
  /**
   * Get triangles in a local AABB from the trimesh.
   * @param result An array of integers, referencing the queried triangles.
   */


  getTrianglesInAABB(aabb, result) {
    unscaledAABB.copy(aabb); // Scale it to local

    const scale = this.scale;
    const isx = scale.x;
    const isy = scale.y;
    const isz = scale.z;
    const l = unscaledAABB.lowerBound;
    const u = unscaledAABB.upperBound;
    l.x /= isx;
    l.y /= isy;
    l.z /= isz;
    u.x /= isx;
    u.y /= isy;
    u.z /= isz;
    return this.tree.aabbQuery(unscaledAABB, result);
  }
  /**
   * setScale
   */


  setScale(scale) {
    const wasUniform = this.scale.x === this.scale.y && this.scale.y === this.scale.z;
    const isUniform = scale.x === scale.y && scale.y === scale.z;

    if (!(wasUniform && isUniform)) {
      // Non-uniform scaling. Need to update normals.
      this.updateNormals();
    }

    this.scale.copy(scale);
    this.updateAABB();
    this.updateBoundingSphereRadius();
  }
  /**
   * Compute the normals of the faces. Will save in the `.normals` array.
   */


  updateNormals() {
    const n = computeNormals_n; // Generate normals

    const normals = this.normals;

    for (let i = 0; i < this.indices.length / 3; i++) {
      const i3 = i * 3;
      const a = this.indices[i3];
      const b = this.indices[i3 + 1];
      const c = this.indices[i3 + 2];
      this.getVertex(a, va);
      this.getVertex(b, vb);
      this.getVertex(c, vc);
      Trimesh.computeNormal(vb, va, vc, n);
      normals[i3] = n.x;
      normals[i3 + 1] = n.y;
      normals[i3 + 2] = n.z;
    }
  }
  /**
   * Update the `.edges` property
   */


  updateEdges() {
    const edges = {};

    const add = (a, b) => {
      const key = a < b ? `${a}_${b}` : `${b}_${a}`;
      edges[key] = true;
    };

    for (let i = 0; i < this.indices.length / 3; i++) {
      const i3 = i * 3;
      const a = this.indices[i3];
      const b = this.indices[i3 + 1];
      const c = this.indices[i3 + 2];
      add(a, b);
      add(b, c);
      add(c, a);
    }

    const keys = Object.keys(edges);
    this.edges = new Int16Array(keys.length * 2);

    for (let i = 0; i < keys.length; i++) {
      const indices = keys[i].split('_');
      this.edges[2 * i] = parseInt(indices[0], 10);
      this.edges[2 * i + 1] = parseInt(indices[1], 10);
    }
  }
  /**
   * Get an edge vertex
   * @param firstOrSecond 0 or 1, depending on which one of the vertices you need.
   * @param vertexStore Where to store the result
   */


  getEdgeVertex(edgeIndex, firstOrSecond, vertexStore) {
    const vertexIndex = this.edges[edgeIndex * 2 + (firstOrSecond ? 1 : 0)];
    this.getVertex(vertexIndex, vertexStore);
  }
  /**
   * Get a vector along an edge.
   */


  getEdgeVector(edgeIndex, vectorStore) {
    const va = getEdgeVector_va;
    const vb = getEdgeVector_vb;
    this.getEdgeVertex(edgeIndex, 0, va);
    this.getEdgeVertex(edgeIndex, 1, vb);
    vb.vsub(va, vectorStore);
  }
  /**
   * Get face normal given 3 vertices
   */


  static computeNormal(va, vb, vc, target) {
    vb.vsub(va, ab);
    vc.vsub(vb, cb);
    cb.cross(ab, target);

    if (!target.isZero()) {
      target.normalize();
    }
  }
  /**
   * Get vertex i.
   * @return The "out" vector object
   */


  getVertex(i, out) {
    const scale = this.scale;

    this._getUnscaledVertex(i, out);

    out.x *= scale.x;
    out.y *= scale.y;
    out.z *= scale.z;
    return out;
  }
  /**
   * Get raw vertex i
   * @return The "out" vector object
   */


  _getUnscaledVertex(i, out) {
    const i3 = i * 3;
    const vertices = this.vertices;
    return out.set(vertices[i3], vertices[i3 + 1], vertices[i3 + 2]);
  }
  /**
   * Get a vertex from the trimesh,transformed by the given position and quaternion.
   * @return The "out" vector object
   */


  getWorldVertex(i, pos, quat, out) {
    this.getVertex(i, out);
    Transform.pointToWorldFrame(pos, quat, out, out);
    return out;
  }
  /**
   * Get the three vertices for triangle i.
   */


  getTriangleVertices(i, a, b, c) {
    const i3 = i * 3;
    this.getVertex(this.indices[i3], a);
    this.getVertex(this.indices[i3 + 1], b);
    this.getVertex(this.indices[i3 + 2], c);
  }
  /**
   * Compute the normal of triangle i.
   * @return The "target" vector object
   */


  getNormal(i, target) {
    const i3 = i * 3;
    return target.set(this.normals[i3], this.normals[i3 + 1], this.normals[i3 + 2]);
  }
  /**
   * @return The "target" vector object
   */


  calculateLocalInertia(mass, target) {
    // Approximate with box inertia
    // Exact inertia calculation is overkill, but see http://geometrictools.com/Documentation/PolyhedralMassProperties.pdf for the correct way to do it
    this.computeLocalAABB(cli_aabb);
    const x = cli_aabb.upperBound.x - cli_aabb.lowerBound.x;
    const y = cli_aabb.upperBound.y - cli_aabb.lowerBound.y;
    const z = cli_aabb.upperBound.z - cli_aabb.lowerBound.z;
    return target.set(1.0 / 12.0 * mass * (2 * y * 2 * y + 2 * z * 2 * z), 1.0 / 12.0 * mass * (2 * x * 2 * x + 2 * z * 2 * z), 1.0 / 12.0 * mass * (2 * y * 2 * y + 2 * x * 2 * x));
  }
  /**
   * Compute the local AABB for the trimesh
   */


  computeLocalAABB(aabb) {
    const l = aabb.lowerBound;
    const u = aabb.upperBound;
    const n = this.vertices.length;
    this.vertices;
    const v = computeLocalAABB_worldVert;
    this.getVertex(0, v);
    l.copy(v);
    u.copy(v);

    for (let i = 0; i !== n; i++) {
      this.getVertex(i, v);

      if (v.x < l.x) {
        l.x = v.x;
      } else if (v.x > u.x) {
        u.x = v.x;
      }

      if (v.y < l.y) {
        l.y = v.y;
      } else if (v.y > u.y) {
        u.y = v.y;
      }

      if (v.z < l.z) {
        l.z = v.z;
      } else if (v.z > u.z) {
        u.z = v.z;
      }
    }
  }
  /**
   * Update the `.aabb` property
   */


  updateAABB() {
    this.computeLocalAABB(this.aabb);
  }
  /**
   * Will update the `.boundingSphereRadius` property
   */


  updateBoundingSphereRadius() {
    // Assume points are distributed with local (0,0,0) as center
    let max2 = 0;
    const vertices = this.vertices;
    const v = new Vec3();

    for (let i = 0, N = vertices.length / 3; i !== N; i++) {
      this.getVertex(i, v);
      const norm2 = v.lengthSquared();

      if (norm2 > max2) {
        max2 = norm2;
      }
    }

    this.boundingSphereRadius = Math.sqrt(max2);
  }
  /**
   * calculateWorldAABB
   */


  calculateWorldAABB(pos, quat, min, max) {
    /*
        const n = this.vertices.length / 3,
            verts = this.vertices;
        const minx,miny,minz,maxx,maxy,maxz;
         const v = tempWorldVertex;
        for(let i=0; i<n; i++){
            this.getVertex(i, v);
            quat.vmult(v, v);
            pos.vadd(v, v);
            if (v.x < minx || minx===undefined){
                minx = v.x;
            } else if(v.x > maxx || maxx===undefined){
                maxx = v.x;
            }
             if (v.y < miny || miny===undefined){
                miny = v.y;
            } else if(v.y > maxy || maxy===undefined){
                maxy = v.y;
            }
             if (v.z < minz || minz===undefined){
                minz = v.z;
            } else if(v.z > maxz || maxz===undefined){
                maxz = v.z;
            }
        }
        min.set(minx,miny,minz);
        max.set(maxx,maxy,maxz);
        */
    // Faster approximation using local AABB
    const frame = calculateWorldAABB_frame;
    const result = calculateWorldAABB_aabb;
    frame.position = pos;
    frame.quaternion = quat;
    this.aabb.toWorldFrame(frame, result);
    min.copy(result.lowerBound);
    max.copy(result.upperBound);
  }
  /**
   * Get approximate volume
   */


  volume() {
    return 4.0 * Math.PI * this.boundingSphereRadius / 3.0;
  }
  /**
   * Create a Trimesh instance, shaped as a torus.
   */


  static createTorus(radius, tube, radialSegments, tubularSegments, arc) {
    if (radius === void 0) {
      radius = 1;
    }

    if (tube === void 0) {
      tube = 0.5;
    }

    if (radialSegments === void 0) {
      radialSegments = 8;
    }

    if (tubularSegments === void 0) {
      tubularSegments = 6;
    }

    if (arc === void 0) {
      arc = Math.PI * 2;
    }

    const vertices = [];
    const indices = [];

    for (let j = 0; j <= radialSegments; j++) {
      for (let i = 0; i <= tubularSegments; i++) {
        const u = i / tubularSegments * arc;
        const v = j / radialSegments * Math.PI * 2;
        const x = (radius + tube * Math.cos(v)) * Math.cos(u);
        const y = (radius + tube * Math.cos(v)) * Math.sin(u);
        const z = tube * Math.sin(v);
        vertices.push(x, y, z);
      }
    }

    for (let j = 1; j <= radialSegments; j++) {
      for (let i = 1; i <= tubularSegments; i++) {
        const a = (tubularSegments + 1) * j + i - 1;
        const b = (tubularSegments + 1) * (j - 1) + i - 1;
        const c = (tubularSegments + 1) * (j - 1) + i;
        const d = (tubularSegments + 1) * j + i;
        indices.push(a, b, d);
        indices.push(b, c, d);
      }
    }

    return new Trimesh(vertices, indices);
  }

}
const computeNormals_n = new Vec3();
const unscaledAABB = new AABB();
const getEdgeVector_va = new Vec3();
const getEdgeVector_vb = new Vec3();
const cb = new Vec3();
const ab = new Vec3();
const va = new Vec3();
const vb = new Vec3();
const vc = new Vec3();
const cli_aabb = new AABB();
const computeLocalAABB_worldVert = new Vec3();
const calculateWorldAABB_frame = new Transform();
const calculateWorldAABB_aabb = new AABB();

/**
 * Constraint equation solver base class.
 */
class Solver {
  /**
   * All equations to be solved
   */

  /**
   * @todo remove useless constructor
   */
  constructor() {
    this.equations = [];
  }
  /**
   * Should be implemented in subclasses!
   * @todo use abstract
   * @return number of iterations performed
   */


  solve(dt, world) {
    return (// Should return the number of iterations done!
      0
    );
  }
  /**
   * Add an equation
   */


  addEquation(eq) {
    if (eq.enabled && !eq.bi.isTrigger && !eq.bj.isTrigger) {
      this.equations.push(eq);
    }
  }
  /**
   * Remove an equation
   */


  removeEquation(eq) {
    const eqs = this.equations;
    const i = eqs.indexOf(eq);

    if (i !== -1) {
      eqs.splice(i, 1);
    }
  }
  /**
   * Add all equations
   */


  removeAllEquations() {
    this.equations.length = 0;
  }

}

/**
 * Constraint equation Gauss-Seidel solver.
 * @todo The spook parameters should be specified for each constraint, not globally.
 * @see https://www8.cs.umu.se/kurser/5DV058/VT09/lectures/spooknotes.pdf
 */
class GSSolver extends Solver {
  /**
   * The number of solver iterations determines quality of the constraints in the world.
   * The more iterations, the more correct simulation. More iterations need more computations though. If you have a large gravity force in your world, you will need more iterations.
   */

  /**
   * When tolerance is reached, the system is assumed to be converged.
   */

  /**
   * @todo remove useless constructor
   */
  constructor() {
    super();
    this.iterations = 10;
    this.tolerance = 1e-7;
  }
  /**
   * Solve
   * @return number of iterations performed
   */


  solve(dt, world) {
    let iter = 0;
    const maxIter = this.iterations;
    const tolSquared = this.tolerance * this.tolerance;
    const equations = this.equations;
    const Neq = equations.length;
    const bodies = world.bodies;
    const Nbodies = bodies.length;
    const h = dt;
    let B;
    let invC;
    let deltalambda;
    let deltalambdaTot;
    let GWlambda;
    let lambdaj; // Update solve mass

    if (Neq !== 0) {
      for (let i = 0; i !== Nbodies; i++) {
        bodies[i].updateSolveMassProperties();
      }
    } // Things that do not change during iteration can be computed once


    const invCs = GSSolver_solve_invCs;
    const Bs = GSSolver_solve_Bs;
    const lambda = GSSolver_solve_lambda;
    invCs.length = Neq;
    Bs.length = Neq;
    lambda.length = Neq;

    for (let i = 0; i !== Neq; i++) {
      const c = equations[i];
      lambda[i] = 0.0;
      Bs[i] = c.computeB(h);
      invCs[i] = 1.0 / c.computeC();
    }

    if (Neq !== 0) {
      // Reset vlambda
      for (let i = 0; i !== Nbodies; i++) {
        const b = bodies[i];
        const vlambda = b.vlambda;
        const wlambda = b.wlambda;
        vlambda.set(0, 0, 0);
        wlambda.set(0, 0, 0);
      } // Iterate over equations


      for (iter = 0; iter !== maxIter; iter++) {
        // Accumulate the total error for each iteration.
        deltalambdaTot = 0.0;

        for (let j = 0; j !== Neq; j++) {
          const c = equations[j]; // Compute iteration

          B = Bs[j];
          invC = invCs[j];
          lambdaj = lambda[j];
          GWlambda = c.computeGWlambda();
          deltalambda = invC * (B - GWlambda - c.eps * lambdaj); // Clamp if we are not within the min/max interval

          if (lambdaj + deltalambda < c.minForce) {
            deltalambda = c.minForce - lambdaj;
          } else if (lambdaj + deltalambda > c.maxForce) {
            deltalambda = c.maxForce - lambdaj;
          }

          lambda[j] += deltalambda;
          deltalambdaTot += deltalambda > 0.0 ? deltalambda : -deltalambda; // abs(deltalambda)

          c.addToWlambda(deltalambda);
        } // If the total error is small enough - stop iterate


        if (deltalambdaTot * deltalambdaTot < tolSquared) {
          break;
        }
      } // Add result to velocity


      for (let i = 0; i !== Nbodies; i++) {
        const b = bodies[i];
        const v = b.velocity;
        const w = b.angularVelocity;
        b.vlambda.vmul(b.linearFactor, b.vlambda);
        v.vadd(b.vlambda, v);
        b.wlambda.vmul(b.angularFactor, b.wlambda);
        w.vadd(b.wlambda, w);
      } // Set the `.multiplier` property of each equation


      let l = equations.length;
      const invDt = 1 / h;

      while (l--) {
        equations[l].multiplier = lambda[l] * invDt;
      }
    }

    return iter;
  }

} // Just temporary number holders that we want to reuse each iteration.

const GSSolver_solve_lambda = [];
const GSSolver_solve_invCs = [];
const GSSolver_solve_Bs = [];

/**
 * Splits the equations into islands and solves them independently. Can improve performance.
 */
class SplitSolver extends Solver {
  /**
   * The number of solver iterations determines quality of the constraints in the world. The more iterations, the more correct simulation. More iterations need more computations though. If you have a large gravity force in your world, you will need more iterations.
   */

  /**
   * When tolerance is reached, the system is assumed to be converged.
   */

  /** subsolver */
  constructor(subsolver) {
    super();
    this.iterations = 10;
    this.tolerance = 1e-7;
    this.subsolver = subsolver;
    this.nodes = [];
    this.nodePool = []; // Create needed nodes, reuse if possible

    while (this.nodePool.length < 128) {
      this.nodePool.push(this.createNode());
    }
  }
  /**
   * createNode
   */


  createNode() {
    return {
      body: null,
      children: [],
      eqs: [],
      visited: false
    };
  }
  /**
   * Solve the subsystems
   * @return number of iterations performed
   */


  solve(dt, world) {
    const nodes = SplitSolver_solve_nodes;
    const nodePool = this.nodePool;
    const bodies = world.bodies;
    const equations = this.equations;
    const Neq = equations.length;
    const Nbodies = bodies.length;
    const subsolver = this.subsolver; // Create needed nodes, reuse if possible

    while (nodePool.length < Nbodies) {
      nodePool.push(this.createNode());
    }

    nodes.length = Nbodies;

    for (let i = 0; i < Nbodies; i++) {
      nodes[i] = nodePool[i];
    } // Reset node values


    for (let i = 0; i !== Nbodies; i++) {
      const node = nodes[i];
      node.body = bodies[i];
      node.children.length = 0;
      node.eqs.length = 0;
      node.visited = false;
    }

    for (let k = 0; k !== Neq; k++) {
      const eq = equations[k];
      const i = bodies.indexOf(eq.bi);
      const j = bodies.indexOf(eq.bj);
      const ni = nodes[i];
      const nj = nodes[j];
      ni.children.push(nj);
      ni.eqs.push(eq);
      nj.children.push(ni);
      nj.eqs.push(eq);
    }

    let child;
    let n = 0;
    let eqs = SplitSolver_solve_eqs;
    subsolver.tolerance = this.tolerance;
    subsolver.iterations = this.iterations;
    const dummyWorld = SplitSolver_solve_dummyWorld;

    while (child = getUnvisitedNode(nodes)) {
      eqs.length = 0;
      dummyWorld.bodies.length = 0;
      bfs(child, visitFunc, dummyWorld.bodies, eqs);
      const Neqs = eqs.length;
      eqs = eqs.sort(sortById);

      for (let i = 0; i !== Neqs; i++) {
        subsolver.addEquation(eqs[i]);
      }

      subsolver.solve(dt, dummyWorld);
      subsolver.removeAllEquations();
      n++;
    }

    return n;
  }

} // Returns the number of subsystems

const SplitSolver_solve_nodes = []; // All allocated node objects

const SplitSolver_solve_eqs = []; // Temp array

const SplitSolver_solve_dummyWorld = {
  bodies: []
}; // Temp object

const STATIC = Body.STATIC;

function getUnvisitedNode(nodes) {
  const Nnodes = nodes.length;

  for (let i = 0; i !== Nnodes; i++) {
    const node = nodes[i];

    if (!node.visited && !(node.body.type & STATIC)) {
      return node;
    }
  }

  return false;
}

const queue = [];

function bfs(root, visitFunc, bds, eqs) {
  queue.push(root);
  root.visited = true;
  visitFunc(root, bds, eqs);

  while (queue.length) {
    const node = queue.pop(); // Loop over unvisited child nodes

    let child;

    while (child = getUnvisitedNode(node.children)) {
      child.visited = true;
      visitFunc(child, bds, eqs);
      queue.push(child);
    }
  }
}

function visitFunc(node, bds, eqs) {
  bds.push(node.body);
  const Neqs = node.eqs.length;

  for (let i = 0; i !== Neqs; i++) {
    const eq = node.eqs[i];

    if (!eqs.includes(eq)) {
      eqs.push(eq);
    }
  }
}

function sortById(a, b) {
  return b.id - a.id;
}

/**
 * For pooling objects that can be reused.
 */
class Pool {
  constructor() {
    this.objects = [];
    this.type = Object;
  }

  /**
   * Release an object after use
   */
  release() {
    const Nargs = arguments.length;

    for (let i = 0; i !== Nargs; i++) {
      this.objects.push(i < 0 || arguments.length <= i ? undefined : arguments[i]);
    }

    return this;
  }
  /**
   * Get an object
   */


  get() {
    if (this.objects.length === 0) {
      return this.constructObject();
    } else {
      return this.objects.pop();
    }
  }
  /**
   * Construct an object. Should be implemented in each subclass.
   */


  constructObject() {
    throw new Error('constructObject() not implemented in this Pool subclass yet!');
  }
  /**
   * @return Self, for chaining
   */


  resize(size) {
    const objects = this.objects;

    while (objects.length > size) {
      objects.pop();
    }

    while (objects.length < size) {
      objects.push(this.constructObject());
    }

    return this;
  }

}

/**
 * Vec3Pool
 */

class Vec3Pool extends Pool {
  constructor() {
    super(...arguments);
    this.type = Vec3;
  }

  /**
   * Construct a vector
   */
  constructObject() {
    return new Vec3();
  }

}

// Naming rule: based of the order in SHAPE_TYPES,
// the first part of the method is formed by the
// shape type that comes before, in the second part
// there is the shape type that comes after in the SHAPE_TYPES list
const COLLISION_TYPES = {
  sphereSphere: Shape.types.SPHERE,
  spherePlane: Shape.types.SPHERE | Shape.types.PLANE,
  boxBox: Shape.types.BOX | Shape.types.BOX,
  sphereBox: Shape.types.SPHERE | Shape.types.BOX,
  planeBox: Shape.types.PLANE | Shape.types.BOX,
  convexConvex: Shape.types.CONVEXPOLYHEDRON,
  sphereConvex: Shape.types.SPHERE | Shape.types.CONVEXPOLYHEDRON,
  planeConvex: Shape.types.PLANE | Shape.types.CONVEXPOLYHEDRON,
  boxConvex: Shape.types.BOX | Shape.types.CONVEXPOLYHEDRON,
  sphereHeightfield: Shape.types.SPHERE | Shape.types.HEIGHTFIELD,
  boxHeightfield: Shape.types.BOX | Shape.types.HEIGHTFIELD,
  convexHeightfield: Shape.types.CONVEXPOLYHEDRON | Shape.types.HEIGHTFIELD,
  sphereParticle: Shape.types.PARTICLE | Shape.types.SPHERE,
  planeParticle: Shape.types.PLANE | Shape.types.PARTICLE,
  boxParticle: Shape.types.BOX | Shape.types.PARTICLE,
  convexParticle: Shape.types.PARTICLE | Shape.types.CONVEXPOLYHEDRON,
  cylinderCylinder: Shape.types.CYLINDER,
  sphereCylinder: Shape.types.SPHERE | Shape.types.CYLINDER,
  planeCylinder: Shape.types.PLANE | Shape.types.CYLINDER,
  boxCylinder: Shape.types.BOX | Shape.types.CYLINDER,
  convexCylinder: Shape.types.CONVEXPOLYHEDRON | Shape.types.CYLINDER,
  heightfieldCylinder: Shape.types.HEIGHTFIELD | Shape.types.CYLINDER,
  particleCylinder: Shape.types.PARTICLE | Shape.types.CYLINDER,
  sphereTrimesh: Shape.types.SPHERE | Shape.types.TRIMESH,
  planeTrimesh: Shape.types.PLANE | Shape.types.TRIMESH
};

/**
 * Helper class for the World. Generates ContactEquations.
 * @todo Sphere-ConvexPolyhedron contacts
 * @todo Contact reduction
 * @todo should move methods to prototype
 */
class Narrowphase {
  /**
   * Internal storage of pooled contact points.
   */

  /**
   * Pooled vectors.
   */
  get [COLLISION_TYPES.sphereSphere]() {
    return this.sphereSphere;
  }

  get [COLLISION_TYPES.spherePlane]() {
    return this.spherePlane;
  }

  get [COLLISION_TYPES.boxBox]() {
    return this.boxBox;
  }

  get [COLLISION_TYPES.sphereBox]() {
    return this.sphereBox;
  }

  get [COLLISION_TYPES.planeBox]() {
    return this.planeBox;
  }

  get [COLLISION_TYPES.convexConvex]() {
    return this.convexConvex;
  }

  get [COLLISION_TYPES.sphereConvex]() {
    return this.sphereConvex;
  }

  get [COLLISION_TYPES.planeConvex]() {
    return this.planeConvex;
  }

  get [COLLISION_TYPES.boxConvex]() {
    return this.boxConvex;
  }

  get [COLLISION_TYPES.sphereHeightfield]() {
    return this.sphereHeightfield;
  }

  get [COLLISION_TYPES.boxHeightfield]() {
    return this.boxHeightfield;
  }

  get [COLLISION_TYPES.convexHeightfield]() {
    return this.convexHeightfield;
  }

  get [COLLISION_TYPES.sphereParticle]() {
    return this.sphereParticle;
  }

  get [COLLISION_TYPES.planeParticle]() {
    return this.planeParticle;
  }

  get [COLLISION_TYPES.boxParticle]() {
    return this.boxParticle;
  }

  get [COLLISION_TYPES.convexParticle]() {
    return this.convexParticle;
  }

  get [COLLISION_TYPES.cylinderCylinder]() {
    return this.convexConvex;
  }

  get [COLLISION_TYPES.sphereCylinder]() {
    return this.sphereConvex;
  }

  get [COLLISION_TYPES.planeCylinder]() {
    return this.planeConvex;
  }

  get [COLLISION_TYPES.boxCylinder]() {
    return this.boxConvex;
  }

  get [COLLISION_TYPES.convexCylinder]() {
    return this.convexConvex;
  }

  get [COLLISION_TYPES.heightfieldCylinder]() {
    return this.heightfieldCylinder;
  }

  get [COLLISION_TYPES.particleCylinder]() {
    return this.particleCylinder;
  }

  get [COLLISION_TYPES.sphereTrimesh]() {
    return this.sphereTrimesh;
  }

  get [COLLISION_TYPES.planeTrimesh]() {
    return this.planeTrimesh;
  } // get [COLLISION_TYPES.convexTrimesh]() {
  //   return this.convexTrimesh
  // }


  constructor(world) {
    this.contactPointPool = [];
    this.frictionEquationPool = [];
    this.result = [];
    this.frictionResult = [];
    this.v3pool = new Vec3Pool();
    this.world = world;
    this.currentContactMaterial = world.defaultContactMaterial;
    this.enableFrictionReduction = false;
  }
  /**
   * Make a contact object, by using the internal pool or creating a new one.
   */


  createContactEquation(bi, bj, si, sj, overrideShapeA, overrideShapeB) {
    let c;

    if (this.contactPointPool.length) {
      c = this.contactPointPool.pop();
      c.bi = bi;
      c.bj = bj;
    } else {
      c = new ContactEquation(bi, bj);
    }

    c.enabled = bi.collisionResponse && bj.collisionResponse && si.collisionResponse && sj.collisionResponse;
    const cm = this.currentContactMaterial;
    c.restitution = cm.restitution;
    c.setSpookParams(cm.contactEquationStiffness, cm.contactEquationRelaxation, this.world.dt);
    const matA = si.material || bi.material;
    const matB = sj.material || bj.material;

    if (matA && matB && matA.restitution >= 0 && matB.restitution >= 0) {
      c.restitution = matA.restitution * matB.restitution;
    }

    c.si = overrideShapeA || si;
    c.sj = overrideShapeB || sj;
    return c;
  }

  createFrictionEquationsFromContact(contactEquation, outArray) {
    const bodyA = contactEquation.bi;
    const bodyB = contactEquation.bj;
    const shapeA = contactEquation.si;
    const shapeB = contactEquation.sj;
    const world = this.world;
    const cm = this.currentContactMaterial; // If friction or restitution were specified in the material, use them

    let friction = cm.friction;
    const matA = shapeA.material || bodyA.material;
    const matB = shapeB.material || bodyB.material;

    if (matA && matB && matA.friction >= 0 && matB.friction >= 0) {
      friction = matA.friction * matB.friction;
    }

    if (friction > 0) {
      // Create 2 tangent equations
      // Users may provide a force different from global gravity to use when computing contact friction.
      const mug = friction * (world.frictionGravity || world.gravity).length();
      let reducedMass = bodyA.invMass + bodyB.invMass;

      if (reducedMass > 0) {
        reducedMass = 1 / reducedMass;
      }

      const pool = this.frictionEquationPool;
      const c1 = pool.length ? pool.pop() : new FrictionEquation(bodyA, bodyB, mug * reducedMass);
      const c2 = pool.length ? pool.pop() : new FrictionEquation(bodyA, bodyB, mug * reducedMass);
      c1.bi = c2.bi = bodyA;
      c1.bj = c2.bj = bodyB;
      c1.minForce = c2.minForce = -mug * reducedMass;
      c1.maxForce = c2.maxForce = mug * reducedMass; // Copy over the relative vectors

      c1.ri.copy(contactEquation.ri);
      c1.rj.copy(contactEquation.rj);
      c2.ri.copy(contactEquation.ri);
      c2.rj.copy(contactEquation.rj); // Construct tangents

      contactEquation.ni.tangents(c1.t, c2.t); // Set spook params

      c1.setSpookParams(cm.frictionEquationStiffness, cm.frictionEquationRelaxation, world.dt);
      c2.setSpookParams(cm.frictionEquationStiffness, cm.frictionEquationRelaxation, world.dt);
      c1.enabled = c2.enabled = contactEquation.enabled;
      outArray.push(c1, c2);
      return true;
    }

    return false;
  }
  /**
   * Take the average N latest contact point on the plane.
   */


  createFrictionFromAverage(numContacts) {
    // The last contactEquation
    let c = this.result[this.result.length - 1]; // Create the result: two "average" friction equations

    if (!this.createFrictionEquationsFromContact(c, this.frictionResult) || numContacts === 1) {
      return;
    }

    const f1 = this.frictionResult[this.frictionResult.length - 2];
    const f2 = this.frictionResult[this.frictionResult.length - 1];
    averageNormal.setZero();
    averageContactPointA.setZero();
    averageContactPointB.setZero();
    const bodyA = c.bi;
    c.bj;

    for (let i = 0; i !== numContacts; i++) {
      c = this.result[this.result.length - 1 - i];

      if (c.bi !== bodyA) {
        averageNormal.vadd(c.ni, averageNormal);
        averageContactPointA.vadd(c.ri, averageContactPointA);
        averageContactPointB.vadd(c.rj, averageContactPointB);
      } else {
        averageNormal.vsub(c.ni, averageNormal);
        averageContactPointA.vadd(c.rj, averageContactPointA);
        averageContactPointB.vadd(c.ri, averageContactPointB);
      }
    }

    const invNumContacts = 1 / numContacts;
    averageContactPointA.scale(invNumContacts, f1.ri);
    averageContactPointB.scale(invNumContacts, f1.rj);
    f2.ri.copy(f1.ri); // Should be the same

    f2.rj.copy(f1.rj);
    averageNormal.normalize();
    averageNormal.tangents(f1.t, f2.t); // return eq;
  }
  /**
   * Generate all contacts between a list of body pairs
   * @param p1 Array of body indices
   * @param p2 Array of body indices
   * @param result Array to store generated contacts
   * @param oldcontacts Optional. Array of reusable contact objects
   */


  getContacts(p1, p2, world, result, oldcontacts, frictionResult, frictionPool) {
    // Save old contact objects
    this.contactPointPool = oldcontacts;
    this.frictionEquationPool = frictionPool;
    this.result = result;
    this.frictionResult = frictionResult;
    const qi = tmpQuat1;
    const qj = tmpQuat2;
    const xi = tmpVec1;
    const xj = tmpVec2;

    for (let k = 0, N = p1.length; k !== N; k++) {
      // Get current collision bodies
      const bi = p1[k];
      const bj = p2[k]; // Get contact material

      let bodyContactMaterial = null;

      if (bi.material && bj.material) {
        bodyContactMaterial = world.getContactMaterial(bi.material, bj.material) || null;
      }

      const justTest = bi.type & Body.KINEMATIC && bj.type & Body.STATIC || bi.type & Body.STATIC && bj.type & Body.KINEMATIC || bi.type & Body.KINEMATIC && bj.type & Body.KINEMATIC;

      for (let i = 0; i < bi.shapes.length; i++) {
        bi.quaternion.mult(bi.shapeOrientations[i], qi);
        bi.quaternion.vmult(bi.shapeOffsets[i], xi);
        xi.vadd(bi.position, xi);
        const si = bi.shapes[i];

        for (let j = 0; j < bj.shapes.length; j++) {
          // Compute world transform of shapes
          bj.quaternion.mult(bj.shapeOrientations[j], qj);
          bj.quaternion.vmult(bj.shapeOffsets[j], xj);
          xj.vadd(bj.position, xj);
          const sj = bj.shapes[j];

          if (!(si.collisionFilterMask & sj.collisionFilterGroup && sj.collisionFilterMask & si.collisionFilterGroup)) {
            continue;
          }

          if (xi.distanceTo(xj) > si.boundingSphereRadius + sj.boundingSphereRadius) {
            continue;
          } // Get collision material


          let shapeContactMaterial = null;

          if (si.material && sj.material) {
            shapeContactMaterial = world.getContactMaterial(si.material, sj.material) || null;
          }

          this.currentContactMaterial = shapeContactMaterial || bodyContactMaterial || world.defaultContactMaterial; // Get contacts

          const resolverIndex = si.type | sj.type;
          const resolver = this[resolverIndex];

          if (resolver) {
            let retval = false; // TO DO: investigate why sphereParticle and convexParticle
            // resolvers expect si and sj shapes to be in reverse order
            // (i.e. larger integer value type first instead of smaller first)

            if (si.type < sj.type) {
              retval = resolver.call(this, si, sj, xi, xj, qi, qj, bi, bj, si, sj, justTest);
            } else {
              retval = resolver.call(this, sj, si, xj, xi, qj, qi, bj, bi, si, sj, justTest);
            }

            if (retval && justTest) {
              // Register overlap
              world.shapeOverlapKeeper.set(si.id, sj.id);
              world.bodyOverlapKeeper.set(bi.id, bj.id);
            }
          }
        }
      }
    }
  }

  sphereSphere(si, sj, xi, xj, qi, qj, bi, bj, rsi, rsj, justTest) {
    if (justTest) {
      return xi.distanceSquared(xj) < (si.radius + sj.radius) ** 2;
    } // We will have only one contact in this case


    const contactEq = this.createContactEquation(bi, bj, si, sj, rsi, rsj); // Contact normal

    xj.vsub(xi, contactEq.ni);
    contactEq.ni.normalize(); // Contact point locations

    contactEq.ri.copy(contactEq.ni);
    contactEq.rj.copy(contactEq.ni);
    contactEq.ri.scale(si.radius, contactEq.ri);
    contactEq.rj.scale(-sj.radius, contactEq.rj);
    contactEq.ri.vadd(xi, contactEq.ri);
    contactEq.ri.vsub(bi.position, contactEq.ri);
    contactEq.rj.vadd(xj, contactEq.rj);
    contactEq.rj.vsub(bj.position, contactEq.rj);
    this.result.push(contactEq);
    this.createFrictionEquationsFromContact(contactEq, this.frictionResult);
  }

  spherePlane(si, sj, xi, xj, qi, qj, bi, bj, rsi, rsj, justTest) {
    // We will have one contact in this case
    const r = this.createContactEquation(bi, bj, si, sj, rsi, rsj); // Contact normal

    r.ni.set(0, 0, 1);
    qj.vmult(r.ni, r.ni);
    r.ni.negate(r.ni); // body i is the sphere, flip normal

    r.ni.normalize(); // Needed?
    // Vector from sphere center to contact point

    r.ni.scale(si.radius, r.ri); // Project down sphere on plane

    xi.vsub(xj, point_on_plane_to_sphere);
    r.ni.scale(r.ni.dot(point_on_plane_to_sphere), plane_to_sphere_ortho);
    point_on_plane_to_sphere.vsub(plane_to_sphere_ortho, r.rj); // The sphere position projected to plane

    if (-point_on_plane_to_sphere.dot(r.ni) <= si.radius) {
      if (justTest) {
        return true;
      } // Make it relative to the body


      const ri = r.ri;
      const rj = r.rj;
      ri.vadd(xi, ri);
      ri.vsub(bi.position, ri);
      rj.vadd(xj, rj);
      rj.vsub(bj.position, rj);
      this.result.push(r);
      this.createFrictionEquationsFromContact(r, this.frictionResult);
    }
  }

  boxBox(si, sj, xi, xj, qi, qj, bi, bj, rsi, rsj, justTest) {
    si.convexPolyhedronRepresentation.material = si.material;
    sj.convexPolyhedronRepresentation.material = sj.material;
    si.convexPolyhedronRepresentation.collisionResponse = si.collisionResponse;
    sj.convexPolyhedronRepresentation.collisionResponse = sj.collisionResponse;
    return this.convexConvex(si.convexPolyhedronRepresentation, sj.convexPolyhedronRepresentation, xi, xj, qi, qj, bi, bj, si, sj, justTest);
  }

  sphereBox(si, sj, xi, xj, qi, qj, bi, bj, rsi, rsj, justTest) {
    const v3pool = this.v3pool; // we refer to the box as body j

    const sides = sphereBox_sides;
    xi.vsub(xj, box_to_sphere);
    sj.getSideNormals(sides, qj);
    const R = si.radius;

    let found = false; // Store the resulting side penetration info

    const side_ns = sphereBox_side_ns;
    const side_ns1 = sphereBox_side_ns1;
    const side_ns2 = sphereBox_side_ns2;
    let side_h = null;
    let side_penetrations = 0;
    let side_dot1 = 0;
    let side_dot2 = 0;
    let side_distance = null;

    for (let idx = 0, nsides = sides.length; idx !== nsides && found === false; idx++) {
      // Get the plane side normal (ns)
      const ns = sphereBox_ns;
      ns.copy(sides[idx]);
      const h = ns.length();
      ns.normalize(); // The normal/distance dot product tells which side of the plane we are

      const dot = box_to_sphere.dot(ns);

      if (dot < h + R && dot > 0) {
        // Intersects plane. Now check the other two dimensions
        const ns1 = sphereBox_ns1;
        const ns2 = sphereBox_ns2;
        ns1.copy(sides[(idx + 1) % 3]);
        ns2.copy(sides[(idx + 2) % 3]);
        const h1 = ns1.length();
        const h2 = ns2.length();
        ns1.normalize();
        ns2.normalize();
        const dot1 = box_to_sphere.dot(ns1);
        const dot2 = box_to_sphere.dot(ns2);

        if (dot1 < h1 && dot1 > -h1 && dot2 < h2 && dot2 > -h2) {
          const dist = Math.abs(dot - h - R);

          if (side_distance === null || dist < side_distance) {
            side_distance = dist;
            side_dot1 = dot1;
            side_dot2 = dot2;
            side_h = h;
            side_ns.copy(ns);
            side_ns1.copy(ns1);
            side_ns2.copy(ns2);
            side_penetrations++;

            if (justTest) {
              return true;
            }
          }
        }
      }
    }

    if (side_penetrations) {
      found = true;
      const r = this.createContactEquation(bi, bj, si, sj, rsi, rsj);
      side_ns.scale(-R, r.ri); // Sphere r

      r.ni.copy(side_ns);
      r.ni.negate(r.ni); // Normal should be out of sphere

      side_ns.scale(side_h, side_ns);
      side_ns1.scale(side_dot1, side_ns1);
      side_ns.vadd(side_ns1, side_ns);
      side_ns2.scale(side_dot2, side_ns2);
      side_ns.vadd(side_ns2, r.rj); // Make relative to bodies

      r.ri.vadd(xi, r.ri);
      r.ri.vsub(bi.position, r.ri);
      r.rj.vadd(xj, r.rj);
      r.rj.vsub(bj.position, r.rj);
      this.result.push(r);
      this.createFrictionEquationsFromContact(r, this.frictionResult);
    } // Check corners


    let rj = v3pool.get();
    const sphere_to_corner = sphereBox_sphere_to_corner;

    for (let j = 0; j !== 2 && !found; j++) {
      for (let k = 0; k !== 2 && !found; k++) {
        for (let l = 0; l !== 2 && !found; l++) {
          rj.set(0, 0, 0);

          if (j) {
            rj.vadd(sides[0], rj);
          } else {
            rj.vsub(sides[0], rj);
          }

          if (k) {
            rj.vadd(sides[1], rj);
          } else {
            rj.vsub(sides[1], rj);
          }

          if (l) {
            rj.vadd(sides[2], rj);
          } else {
            rj.vsub(sides[2], rj);
          } // World position of corner


          xj.vadd(rj, sphere_to_corner);
          sphere_to_corner.vsub(xi, sphere_to_corner);

          if (sphere_to_corner.lengthSquared() < R * R) {
            if (justTest) {
              return true;
            }

            found = true;
            const r = this.createContactEquation(bi, bj, si, sj, rsi, rsj);
            r.ri.copy(sphere_to_corner);
            r.ri.normalize();
            r.ni.copy(r.ri);
            r.ri.scale(R, r.ri);
            r.rj.copy(rj); // Make relative to bodies

            r.ri.vadd(xi, r.ri);
            r.ri.vsub(bi.position, r.ri);
            r.rj.vadd(xj, r.rj);
            r.rj.vsub(bj.position, r.rj);
            this.result.push(r);
            this.createFrictionEquationsFromContact(r, this.frictionResult);
          }
        }
      }
    }

    v3pool.release(rj);
    rj = null; // Check edges

    const edgeTangent = v3pool.get();
    const edgeCenter = v3pool.get();
    const r = v3pool.get(); // r = edge center to sphere center

    const orthogonal = v3pool.get();
    const dist = v3pool.get();
    const Nsides = sides.length;

    for (let j = 0; j !== Nsides && !found; j++) {
      for (let k = 0; k !== Nsides && !found; k++) {
        if (j % 3 !== k % 3) {
          // Get edge tangent
          sides[k].cross(sides[j], edgeTangent);
          edgeTangent.normalize();
          sides[j].vadd(sides[k], edgeCenter);
          r.copy(xi);
          r.vsub(edgeCenter, r);
          r.vsub(xj, r);
          const orthonorm = r.dot(edgeTangent); // distance from edge center to sphere center in the tangent direction

          edgeTangent.scale(orthonorm, orthogonal); // Vector from edge center to sphere center in the tangent direction
          // Find the third side orthogonal to this one

          let l = 0;

          while (l === j % 3 || l === k % 3) {
            l++;
          } // vec from edge center to sphere projected to the plane orthogonal to the edge tangent


          dist.copy(xi);
          dist.vsub(orthogonal, dist);
          dist.vsub(edgeCenter, dist);
          dist.vsub(xj, dist); // Distances in tangent direction and distance in the plane orthogonal to it

          const tdist = Math.abs(orthonorm);
          const ndist = dist.length();

          if (tdist < sides[l].length() && ndist < R) {
            if (justTest) {
              return true;
            }

            found = true;
            const res = this.createContactEquation(bi, bj, si, sj, rsi, rsj);
            edgeCenter.vadd(orthogonal, res.rj); // box rj

            res.rj.copy(res.rj);
            dist.negate(res.ni);
            res.ni.normalize();
            res.ri.copy(res.rj);
            res.ri.vadd(xj, res.ri);
            res.ri.vsub(xi, res.ri);
            res.ri.normalize();
            res.ri.scale(R, res.ri); // Make relative to bodies

            res.ri.vadd(xi, res.ri);
            res.ri.vsub(bi.position, res.ri);
            res.rj.vadd(xj, res.rj);
            res.rj.vsub(bj.position, res.rj);
            this.result.push(res);
            this.createFrictionEquationsFromContact(res, this.frictionResult);
          }
        }
      }
    }

    v3pool.release(edgeTangent, edgeCenter, r, orthogonal, dist);
  }

  planeBox(si, sj, xi, xj, qi, qj, bi, bj, rsi, rsj, justTest) {
    sj.convexPolyhedronRepresentation.material = sj.material;
    sj.convexPolyhedronRepresentation.collisionResponse = sj.collisionResponse;
    sj.convexPolyhedronRepresentation.id = sj.id;
    return this.planeConvex(si, sj.convexPolyhedronRepresentation, xi, xj, qi, qj, bi, bj, si, sj, justTest);
  }

  convexConvex(si, sj, xi, xj, qi, qj, bi, bj, rsi, rsj, justTest, faceListA, faceListB) {
    const sepAxis = convexConvex_sepAxis;

    if (xi.distanceTo(xj) > si.boundingSphereRadius + sj.boundingSphereRadius) {
      return;
    }

    if (si.findSeparatingAxis(sj, xi, qi, xj, qj, sepAxis, faceListA, faceListB)) {
      const res = [];
      const q = convexConvex_q;
      si.clipAgainstHull(xi, qi, sj, xj, qj, sepAxis, -100, 100, res);
      let numContacts = 0;

      for (let j = 0; j !== res.length; j++) {
        if (justTest) {
          return true;
        }

        const r = this.createContactEquation(bi, bj, si, sj, rsi, rsj);
        const ri = r.ri;
        const rj = r.rj;
        sepAxis.negate(r.ni);
        res[j].normal.negate(q);
        q.scale(res[j].depth, q);
        res[j].point.vadd(q, ri);
        rj.copy(res[j].point); // Contact points are in world coordinates. Transform back to relative

        ri.vsub(xi, ri);
        rj.vsub(xj, rj); // Make relative to bodies

        ri.vadd(xi, ri);
        ri.vsub(bi.position, ri);
        rj.vadd(xj, rj);
        rj.vsub(bj.position, rj);
        this.result.push(r);
        numContacts++;

        if (!this.enableFrictionReduction) {
          this.createFrictionEquationsFromContact(r, this.frictionResult);
        }
      }

      if (this.enableFrictionReduction && numContacts) {
        this.createFrictionFromAverage(numContacts);
      }
    }
  }

  sphereConvex(si, sj, xi, xj, qi, qj, bi, bj, rsi, rsj, justTest) {
    const v3pool = this.v3pool;
    xi.vsub(xj, convex_to_sphere);
    const normals = sj.faceNormals;
    const faces = sj.faces;
    const verts = sj.vertices;
    const R = si.radius;
    //     return;
    // }

    let found = false; // Check corners

    for (let i = 0; i !== verts.length; i++) {
      const v = verts[i]; // World position of corner

      const worldCorner = sphereConvex_worldCorner;
      qj.vmult(v, worldCorner);
      xj.vadd(worldCorner, worldCorner);
      const sphere_to_corner = sphereConvex_sphereToCorner;
      worldCorner.vsub(xi, sphere_to_corner);

      if (sphere_to_corner.lengthSquared() < R * R) {
        if (justTest) {
          return true;
        }

        found = true;
        const r = this.createContactEquation(bi, bj, si, sj, rsi, rsj);
        r.ri.copy(sphere_to_corner);
        r.ri.normalize();
        r.ni.copy(r.ri);
        r.ri.scale(R, r.ri);
        worldCorner.vsub(xj, r.rj); // Should be relative to the body.

        r.ri.vadd(xi, r.ri);
        r.ri.vsub(bi.position, r.ri); // Should be relative to the body.

        r.rj.vadd(xj, r.rj);
        r.rj.vsub(bj.position, r.rj);
        this.result.push(r);
        this.createFrictionEquationsFromContact(r, this.frictionResult);
        return;
      }
    } // Check side (plane) intersections


    for (let i = 0, nfaces = faces.length; i !== nfaces && found === false; i++) {
      const normal = normals[i];
      const face = faces[i]; // Get world-transformed normal of the face

      const worldNormal = sphereConvex_worldNormal;
      qj.vmult(normal, worldNormal); // Get a world vertex from the face

      const worldPoint = sphereConvex_worldPoint;
      qj.vmult(verts[face[0]], worldPoint);
      worldPoint.vadd(xj, worldPoint); // Get a point on the sphere, closest to the face normal

      const worldSpherePointClosestToPlane = sphereConvex_worldSpherePointClosestToPlane;
      worldNormal.scale(-R, worldSpherePointClosestToPlane);
      xi.vadd(worldSpherePointClosestToPlane, worldSpherePointClosestToPlane); // Vector from a face point to the closest point on the sphere

      const penetrationVec = sphereConvex_penetrationVec;
      worldSpherePointClosestToPlane.vsub(worldPoint, penetrationVec); // The penetration. Negative value means overlap.

      const penetration = penetrationVec.dot(worldNormal);
      const worldPointToSphere = sphereConvex_sphereToWorldPoint;
      xi.vsub(worldPoint, worldPointToSphere);

      if (penetration < 0 && worldPointToSphere.dot(worldNormal) > 0) {
        // Intersects plane. Now check if the sphere is inside the face polygon
        const faceVerts = []; // Face vertices, in world coords

        for (let j = 0, Nverts = face.length; j !== Nverts; j++) {
          const worldVertex = v3pool.get();
          qj.vmult(verts[face[j]], worldVertex);
          xj.vadd(worldVertex, worldVertex);
          faceVerts.push(worldVertex);
        }

        if (pointInPolygon(faceVerts, worldNormal, xi)) {
          // Is the sphere center in the face polygon?
          if (justTest) {
            return true;
          }

          found = true;
          const r = this.createContactEquation(bi, bj, si, sj, rsi, rsj);
          worldNormal.scale(-R, r.ri); // Contact offset, from sphere center to contact

          worldNormal.negate(r.ni); // Normal pointing out of sphere

          const penetrationVec2 = v3pool.get();
          worldNormal.scale(-penetration, penetrationVec2);
          const penetrationSpherePoint = v3pool.get();
          worldNormal.scale(-R, penetrationSpherePoint); //xi.vsub(xj).vadd(penetrationSpherePoint).vadd(penetrationVec2 , r.rj);

          xi.vsub(xj, r.rj);
          r.rj.vadd(penetrationSpherePoint, r.rj);
          r.rj.vadd(penetrationVec2, r.rj); // Should be relative to the body.

          r.rj.vadd(xj, r.rj);
          r.rj.vsub(bj.position, r.rj); // Should be relative to the body.

          r.ri.vadd(xi, r.ri);
          r.ri.vsub(bi.position, r.ri);
          v3pool.release(penetrationVec2);
          v3pool.release(penetrationSpherePoint);
          this.result.push(r);
          this.createFrictionEquationsFromContact(r, this.frictionResult); // Release world vertices

          for (let j = 0, Nfaceverts = faceVerts.length; j !== Nfaceverts; j++) {
            v3pool.release(faceVerts[j]);
          }

          return; // We only expect *one* face contact
        } else {
          // Edge?
          for (let j = 0; j !== face.length; j++) {
            // Get two world transformed vertices
            const v1 = v3pool.get();
            const v2 = v3pool.get();
            qj.vmult(verts[face[(j + 1) % face.length]], v1);
            qj.vmult(verts[face[(j + 2) % face.length]], v2);
            xj.vadd(v1, v1);
            xj.vadd(v2, v2); // Construct edge vector

            const edge = sphereConvex_edge;
            v2.vsub(v1, edge); // Construct the same vector, but normalized

            const edgeUnit = sphereConvex_edgeUnit;
            edge.unit(edgeUnit); // p is xi projected onto the edge

            const p = v3pool.get();
            const v1_to_xi = v3pool.get();
            xi.vsub(v1, v1_to_xi);
            const dot = v1_to_xi.dot(edgeUnit);
            edgeUnit.scale(dot, p);
            p.vadd(v1, p); // Compute a vector from p to the center of the sphere

            const xi_to_p = v3pool.get();
            p.vsub(xi, xi_to_p); // Collision if the edge-sphere distance is less than the radius
            // AND if p is in between v1 and v2

            if (dot > 0 && dot * dot < edge.lengthSquared() && xi_to_p.lengthSquared() < R * R) {
              // Collision if the edge-sphere distance is less than the radius
              // Edge contact!
              if (justTest) {
                return true;
              }

              const r = this.createContactEquation(bi, bj, si, sj, rsi, rsj);
              p.vsub(xj, r.rj);
              p.vsub(xi, r.ni);
              r.ni.normalize();
              r.ni.scale(R, r.ri); // Should be relative to the body.

              r.rj.vadd(xj, r.rj);
              r.rj.vsub(bj.position, r.rj); // Should be relative to the body.

              r.ri.vadd(xi, r.ri);
              r.ri.vsub(bi.position, r.ri);
              this.result.push(r);
              this.createFrictionEquationsFromContact(r, this.frictionResult); // Release world vertices

              for (let j = 0, Nfaceverts = faceVerts.length; j !== Nfaceverts; j++) {
                v3pool.release(faceVerts[j]);
              }

              v3pool.release(v1);
              v3pool.release(v2);
              v3pool.release(p);
              v3pool.release(xi_to_p);
              v3pool.release(v1_to_xi);
              return;
            }

            v3pool.release(v1);
            v3pool.release(v2);
            v3pool.release(p);
            v3pool.release(xi_to_p);
            v3pool.release(v1_to_xi);
          }
        } // Release world vertices


        for (let j = 0, Nfaceverts = faceVerts.length; j !== Nfaceverts; j++) {
          v3pool.release(faceVerts[j]);
        }
      }
    }
  }

  planeConvex(planeShape, convexShape, planePosition, convexPosition, planeQuat, convexQuat, planeBody, convexBody, si, sj, justTest) {
    // Simply return the points behind the plane.
    const worldVertex = planeConvex_v;
    const worldNormal = planeConvex_normal;
    worldNormal.set(0, 0, 1);
    planeQuat.vmult(worldNormal, worldNormal); // Turn normal according to plane orientation

    let numContacts = 0;
    const relpos = planeConvex_relpos;

    for (let i = 0; i !== convexShape.vertices.length; i++) {
      // Get world convex vertex
      worldVertex.copy(convexShape.vertices[i]);
      convexQuat.vmult(worldVertex, worldVertex);
      convexPosition.vadd(worldVertex, worldVertex);
      worldVertex.vsub(planePosition, relpos);
      const dot = worldNormal.dot(relpos);

      if (dot <= 0.0) {
        if (justTest) {
          return true;
        }

        const r = this.createContactEquation(planeBody, convexBody, planeShape, convexShape, si, sj); // Get vertex position projected on plane

        const projected = planeConvex_projected;
        worldNormal.scale(worldNormal.dot(relpos), projected);
        worldVertex.vsub(projected, projected);
        projected.vsub(planePosition, r.ri); // From plane to vertex projected on plane

        r.ni.copy(worldNormal); // Contact normal is the plane normal out from plane
        // rj is now just the vector from the convex center to the vertex

        worldVertex.vsub(convexPosition, r.rj); // Make it relative to the body

        r.ri.vadd(planePosition, r.ri);
        r.ri.vsub(planeBody.position, r.ri);
        r.rj.vadd(convexPosition, r.rj);
        r.rj.vsub(convexBody.position, r.rj);
        this.result.push(r);
        numContacts++;

        if (!this.enableFrictionReduction) {
          this.createFrictionEquationsFromContact(r, this.frictionResult);
        }
      }
    }

    if (this.enableFrictionReduction && numContacts) {
      this.createFrictionFromAverage(numContacts);
    }
  }

  boxConvex(si, sj, xi, xj, qi, qj, bi, bj, rsi, rsj, justTest) {
    si.convexPolyhedronRepresentation.material = si.material;
    si.convexPolyhedronRepresentation.collisionResponse = si.collisionResponse;
    return this.convexConvex(si.convexPolyhedronRepresentation, sj, xi, xj, qi, qj, bi, bj, si, sj, justTest);
  }

  sphereHeightfield(sphereShape, hfShape, spherePos, hfPos, sphereQuat, hfQuat, sphereBody, hfBody, rsi, rsj, justTest) {
    const data = hfShape.data;
    const radius = sphereShape.radius;
    const w = hfShape.elementSize;
    const worldPillarOffset = sphereHeightfield_tmp2; // Get sphere position to heightfield local!

    const localSpherePos = sphereHeightfield_tmp1;
    Transform.pointToLocalFrame(hfPos, hfQuat, spherePos, localSpherePos); // Get the index of the data points to test against

    let iMinX = Math.floor((localSpherePos.x - radius) / w) - 1;
    let iMaxX = Math.ceil((localSpherePos.x + radius) / w) + 1;
    let iMinY = Math.floor((localSpherePos.y - radius) / w) - 1;
    let iMaxY = Math.ceil((localSpherePos.y + radius) / w) + 1; // Bail out if we are out of the terrain

    if (iMaxX < 0 || iMaxY < 0 || iMinX > data.length || iMinY > data[0].length) {
      return;
    } // Clamp index to edges


    if (iMinX < 0) {
      iMinX = 0;
    }

    if (iMaxX < 0) {
      iMaxX = 0;
    }

    if (iMinY < 0) {
      iMinY = 0;
    }

    if (iMaxY < 0) {
      iMaxY = 0;
    }

    if (iMinX >= data.length) {
      iMinX = data.length - 1;
    }

    if (iMaxX >= data.length) {
      iMaxX = data.length - 1;
    }

    if (iMaxY >= data[0].length) {
      iMaxY = data[0].length - 1;
    }

    if (iMinY >= data[0].length) {
      iMinY = data[0].length - 1;
    }

    const minMax = [];
    hfShape.getRectMinMax(iMinX, iMinY, iMaxX, iMaxY, minMax);
    const min = minMax[0];
    const max = minMax[1]; // Bail out if we can't touch the bounding height box

    if (localSpherePos.z - radius > max || localSpherePos.z + radius < min) {
      return;
    }

    const result = this.result;

    for (let i = iMinX; i < iMaxX; i++) {
      for (let j = iMinY; j < iMaxY; j++) {
        const numContactsBefore = result.length;
        let intersecting = false; // Lower triangle

        hfShape.getConvexTrianglePillar(i, j, false);
        Transform.pointToWorldFrame(hfPos, hfQuat, hfShape.pillarOffset, worldPillarOffset);

        if (spherePos.distanceTo(worldPillarOffset) < hfShape.pillarConvex.boundingSphereRadius + sphereShape.boundingSphereRadius) {
          intersecting = this.sphereConvex(sphereShape, hfShape.pillarConvex, spherePos, worldPillarOffset, sphereQuat, hfQuat, sphereBody, hfBody, sphereShape, hfShape, justTest);
        }

        if (justTest && intersecting) {
          return true;
        } // Upper triangle


        hfShape.getConvexTrianglePillar(i, j, true);
        Transform.pointToWorldFrame(hfPos, hfQuat, hfShape.pillarOffset, worldPillarOffset);

        if (spherePos.distanceTo(worldPillarOffset) < hfShape.pillarConvex.boundingSphereRadius + sphereShape.boundingSphereRadius) {
          intersecting = this.sphereConvex(sphereShape, hfShape.pillarConvex, spherePos, worldPillarOffset, sphereQuat, hfQuat, sphereBody, hfBody, sphereShape, hfShape, justTest);
        }

        if (justTest && intersecting) {
          return true;
        }

        const numContacts = result.length - numContactsBefore;

        if (numContacts > 2) {
          return;
        }
        /*
          // Skip all but 1
          for (let k = 0; k < numContacts - 1; k++) {
              result.pop();
          }
        */

      }
    }
  }

  boxHeightfield(si, sj, xi, xj, qi, qj, bi, bj, rsi, rsj, justTest) {
    si.convexPolyhedronRepresentation.material = si.material;
    si.convexPolyhedronRepresentation.collisionResponse = si.collisionResponse;
    return this.convexHeightfield(si.convexPolyhedronRepresentation, sj, xi, xj, qi, qj, bi, bj, si, sj, justTest);
  }

  convexHeightfield(convexShape, hfShape, convexPos, hfPos, convexQuat, hfQuat, convexBody, hfBody, rsi, rsj, justTest) {
    const data = hfShape.data;
    const w = hfShape.elementSize;
    const radius = convexShape.boundingSphereRadius;
    const worldPillarOffset = convexHeightfield_tmp2;
    const faceList = convexHeightfield_faceList; // Get sphere position to heightfield local!

    const localConvexPos = convexHeightfield_tmp1;
    Transform.pointToLocalFrame(hfPos, hfQuat, convexPos, localConvexPos); // Get the index of the data points to test against

    let iMinX = Math.floor((localConvexPos.x - radius) / w) - 1;
    let iMaxX = Math.ceil((localConvexPos.x + radius) / w) + 1;
    let iMinY = Math.floor((localConvexPos.y - radius) / w) - 1;
    let iMaxY = Math.ceil((localConvexPos.y + radius) / w) + 1; // Bail out if we are out of the terrain

    if (iMaxX < 0 || iMaxY < 0 || iMinX > data.length || iMinY > data[0].length) {
      return;
    } // Clamp index to edges


    if (iMinX < 0) {
      iMinX = 0;
    }

    if (iMaxX < 0) {
      iMaxX = 0;
    }

    if (iMinY < 0) {
      iMinY = 0;
    }

    if (iMaxY < 0) {
      iMaxY = 0;
    }

    if (iMinX >= data.length) {
      iMinX = data.length - 1;
    }

    if (iMaxX >= data.length) {
      iMaxX = data.length - 1;
    }

    if (iMaxY >= data[0].length) {
      iMaxY = data[0].length - 1;
    }

    if (iMinY >= data[0].length) {
      iMinY = data[0].length - 1;
    }

    const minMax = [];
    hfShape.getRectMinMax(iMinX, iMinY, iMaxX, iMaxY, minMax);
    const min = minMax[0];
    const max = minMax[1]; // Bail out if we're cant touch the bounding height box

    if (localConvexPos.z - radius > max || localConvexPos.z + radius < min) {
      return;
    }

    for (let i = iMinX; i < iMaxX; i++) {
      for (let j = iMinY; j < iMaxY; j++) {
        let intersecting = false; // Lower triangle

        hfShape.getConvexTrianglePillar(i, j, false);
        Transform.pointToWorldFrame(hfPos, hfQuat, hfShape.pillarOffset, worldPillarOffset);

        if (convexPos.distanceTo(worldPillarOffset) < hfShape.pillarConvex.boundingSphereRadius + convexShape.boundingSphereRadius) {
          intersecting = this.convexConvex(convexShape, hfShape.pillarConvex, convexPos, worldPillarOffset, convexQuat, hfQuat, convexBody, hfBody, null, null, justTest, faceList, null);
        }

        if (justTest && intersecting) {
          return true;
        } // Upper triangle


        hfShape.getConvexTrianglePillar(i, j, true);
        Transform.pointToWorldFrame(hfPos, hfQuat, hfShape.pillarOffset, worldPillarOffset);

        if (convexPos.distanceTo(worldPillarOffset) < hfShape.pillarConvex.boundingSphereRadius + convexShape.boundingSphereRadius) {
          intersecting = this.convexConvex(convexShape, hfShape.pillarConvex, convexPos, worldPillarOffset, convexQuat, hfQuat, convexBody, hfBody, null, null, justTest, faceList, null);
        }

        if (justTest && intersecting) {
          return true;
        }
      }
    }
  }

  sphereParticle(sj, si, xj, xi, qj, qi, bj, bi, rsi, rsj, justTest) {
    // The normal is the unit vector from sphere center to particle center
    const normal = particleSphere_normal;
    normal.set(0, 0, 1);
    xi.vsub(xj, normal);
    const lengthSquared = normal.lengthSquared();

    if (lengthSquared <= sj.radius * sj.radius) {
      if (justTest) {
        return true;
      }

      const r = this.createContactEquation(bi, bj, si, sj, rsi, rsj);
      normal.normalize();
      r.rj.copy(normal);
      r.rj.scale(sj.radius, r.rj);
      r.ni.copy(normal); // Contact normal

      r.ni.negate(r.ni);
      r.ri.set(0, 0, 0); // Center of particle

      this.result.push(r);
      this.createFrictionEquationsFromContact(r, this.frictionResult);
    }
  }

  planeParticle(sj, si, xj, xi, qj, qi, bj, bi, rsi, rsj, justTest) {
    const normal = particlePlane_normal;
    normal.set(0, 0, 1);
    bj.quaternion.vmult(normal, normal); // Turn normal according to plane orientation

    const relpos = particlePlane_relpos;
    xi.vsub(bj.position, relpos);
    const dot = normal.dot(relpos);

    if (dot <= 0.0) {
      if (justTest) {
        return true;
      }

      const r = this.createContactEquation(bi, bj, si, sj, rsi, rsj);
      r.ni.copy(normal); // Contact normal is the plane normal

      r.ni.negate(r.ni);
      r.ri.set(0, 0, 0); // Center of particle
      // Get particle position projected on plane

      const projected = particlePlane_projected;
      normal.scale(normal.dot(xi), projected);
      xi.vsub(projected, projected); //projected.vadd(bj.position,projected);
      // rj is now the projected world position minus plane position

      r.rj.copy(projected);
      this.result.push(r);
      this.createFrictionEquationsFromContact(r, this.frictionResult);
    }
  }

  boxParticle(si, sj, xi, xj, qi, qj, bi, bj, rsi, rsj, justTest) {
    si.convexPolyhedronRepresentation.material = si.material;
    si.convexPolyhedronRepresentation.collisionResponse = si.collisionResponse;
    return this.convexParticle(si.convexPolyhedronRepresentation, sj, xi, xj, qi, qj, bi, bj, si, sj, justTest);
  }

  convexParticle(sj, si, xj, xi, qj, qi, bj, bi, rsi, rsj, justTest) {
    let penetratedFaceIndex = -1;
    const penetratedFaceNormal = convexParticle_penetratedFaceNormal;
    const worldPenetrationVec = convexParticle_worldPenetrationVec;
    let minPenetration = null;

    const local = convexParticle_local;
    local.copy(xi);
    local.vsub(xj, local); // Convert position to relative the convex origin

    qj.conjugate(cqj);
    cqj.vmult(local, local);

    if (sj.pointIsInside(local)) {
      if (sj.worldVerticesNeedsUpdate) {
        sj.computeWorldVertices(xj, qj);
      }

      if (sj.worldFaceNormalsNeedsUpdate) {
        sj.computeWorldFaceNormals(qj);
      } // For each world polygon in the polyhedra


      for (let i = 0, nfaces = sj.faces.length; i !== nfaces; i++) {
        // Construct world face vertices
        const verts = [sj.worldVertices[sj.faces[i][0]]];
        const normal = sj.worldFaceNormals[i]; // Check how much the particle penetrates the polygon plane.

        xi.vsub(verts[0], convexParticle_vertexToParticle);
        const penetration = -normal.dot(convexParticle_vertexToParticle);

        if (minPenetration === null || Math.abs(penetration) < Math.abs(minPenetration)) {
          if (justTest) {
            return true;
          }

          minPenetration = penetration;
          penetratedFaceIndex = i;
          penetratedFaceNormal.copy(normal);
        }
      }

      if (penetratedFaceIndex !== -1) {
        // Setup contact
        const r = this.createContactEquation(bi, bj, si, sj, rsi, rsj);
        penetratedFaceNormal.scale(minPenetration, worldPenetrationVec); // rj is the particle position projected to the face

        worldPenetrationVec.vadd(xi, worldPenetrationVec);
        worldPenetrationVec.vsub(xj, worldPenetrationVec);
        r.rj.copy(worldPenetrationVec); //const projectedToFace = xi.vsub(xj).vadd(worldPenetrationVec);
        //projectedToFace.copy(r.rj);
        //qj.vmult(r.rj,r.rj);

        penetratedFaceNormal.negate(r.ni); // Contact normal

        r.ri.set(0, 0, 0); // Center of particle

        const ri = r.ri;
        const rj = r.rj; // Make relative to bodies

        ri.vadd(xi, ri);
        ri.vsub(bi.position, ri);
        rj.vadd(xj, rj);
        rj.vsub(bj.position, rj);
        this.result.push(r);
        this.createFrictionEquationsFromContact(r, this.frictionResult);
      } else {
        console.warn('Point found inside convex, but did not find penetrating face!');
      }
    }
  }

  heightfieldCylinder(hfShape, convexShape, hfPos, convexPos, hfQuat, convexQuat, hfBody, convexBody, rsi, rsj, justTest) {
    return this.convexHeightfield(convexShape, hfShape, convexPos, hfPos, convexQuat, hfQuat, convexBody, hfBody, rsi, rsj, justTest);
  }

  particleCylinder(si, sj, xi, xj, qi, qj, bi, bj, rsi, rsj, justTest) {
    return this.convexParticle(sj, si, xj, xi, qj, qi, bj, bi, rsi, rsj, justTest);
  }

  sphereTrimesh(sphereShape, trimeshShape, spherePos, trimeshPos, sphereQuat, trimeshQuat, sphereBody, trimeshBody, rsi, rsj, justTest) {
    const edgeVertexA = sphereTrimesh_edgeVertexA;
    const edgeVertexB = sphereTrimesh_edgeVertexB;
    const edgeVector = sphereTrimesh_edgeVector;
    const edgeVectorUnit = sphereTrimesh_edgeVectorUnit;
    const localSpherePos = sphereTrimesh_localSpherePos;
    const tmp = sphereTrimesh_tmp;
    const localSphereAABB = sphereTrimesh_localSphereAABB;
    const v2 = sphereTrimesh_v2;
    const relpos = sphereTrimesh_relpos;
    const triangles = sphereTrimesh_triangles; // Convert sphere position to local in the trimesh

    Transform.pointToLocalFrame(trimeshPos, trimeshQuat, spherePos, localSpherePos); // Get the aabb of the sphere locally in the trimesh

    const sphereRadius = sphereShape.radius;
    localSphereAABB.lowerBound.set(localSpherePos.x - sphereRadius, localSpherePos.y - sphereRadius, localSpherePos.z - sphereRadius);
    localSphereAABB.upperBound.set(localSpherePos.x + sphereRadius, localSpherePos.y + sphereRadius, localSpherePos.z + sphereRadius);
    trimeshShape.getTrianglesInAABB(localSphereAABB, triangles); //for (let i = 0; i < trimeshShape.indices.length / 3; i++) triangles.push(i); // All
    // Vertices

    const v = sphereTrimesh_v;
    const radiusSquared = sphereShape.radius * sphereShape.radius;

    for (let i = 0; i < triangles.length; i++) {
      for (let j = 0; j < 3; j++) {
        trimeshShape.getVertex(trimeshShape.indices[triangles[i] * 3 + j], v); // Check vertex overlap in sphere

        v.vsub(localSpherePos, relpos);

        if (relpos.lengthSquared() <= radiusSquared) {
          // Safe up
          v2.copy(v);
          Transform.pointToWorldFrame(trimeshPos, trimeshQuat, v2, v);
          v.vsub(spherePos, relpos);

          if (justTest) {
            return true;
          }

          let r = this.createContactEquation(sphereBody, trimeshBody, sphereShape, trimeshShape, rsi, rsj);
          r.ni.copy(relpos);
          r.ni.normalize(); // ri is the vector from sphere center to the sphere surface

          r.ri.copy(r.ni);
          r.ri.scale(sphereShape.radius, r.ri);
          r.ri.vadd(spherePos, r.ri);
          r.ri.vsub(sphereBody.position, r.ri);
          r.rj.copy(v);
          r.rj.vsub(trimeshBody.position, r.rj); // Store result

          this.result.push(r);
          this.createFrictionEquationsFromContact(r, this.frictionResult);
        }
      }
    } // Check all edges


    for (let i = 0; i < triangles.length; i++) {
      for (let j = 0; j < 3; j++) {
        trimeshShape.getVertex(trimeshShape.indices[triangles[i] * 3 + j], edgeVertexA);
        trimeshShape.getVertex(trimeshShape.indices[triangles[i] * 3 + (j + 1) % 3], edgeVertexB);
        edgeVertexB.vsub(edgeVertexA, edgeVector); // Project sphere position to the edge

        localSpherePos.vsub(edgeVertexB, tmp);
        const positionAlongEdgeB = tmp.dot(edgeVector);
        localSpherePos.vsub(edgeVertexA, tmp);
        let positionAlongEdgeA = tmp.dot(edgeVector);

        if (positionAlongEdgeA > 0 && positionAlongEdgeB < 0) {
          // Now check the orthogonal distance from edge to sphere center
          localSpherePos.vsub(edgeVertexA, tmp);
          edgeVectorUnit.copy(edgeVector);
          edgeVectorUnit.normalize();
          positionAlongEdgeA = tmp.dot(edgeVectorUnit);
          edgeVectorUnit.scale(positionAlongEdgeA, tmp);
          tmp.vadd(edgeVertexA, tmp); // tmp is now the sphere center position projected to the edge, defined locally in the trimesh frame

          const dist = tmp.distanceTo(localSpherePos);

          if (dist < sphereShape.radius) {
            if (justTest) {
              return true;
            }

            const r = this.createContactEquation(sphereBody, trimeshBody, sphereShape, trimeshShape, rsi, rsj);
            tmp.vsub(localSpherePos, r.ni);
            r.ni.normalize();
            r.ni.scale(sphereShape.radius, r.ri);
            r.ri.vadd(spherePos, r.ri);
            r.ri.vsub(sphereBody.position, r.ri);
            Transform.pointToWorldFrame(trimeshPos, trimeshQuat, tmp, tmp);
            tmp.vsub(trimeshBody.position, r.rj);
            Transform.vectorToWorldFrame(trimeshQuat, r.ni, r.ni);
            Transform.vectorToWorldFrame(trimeshQuat, r.ri, r.ri);
            this.result.push(r);
            this.createFrictionEquationsFromContact(r, this.frictionResult);
          }
        }
      }
    } // Triangle faces


    const va = sphereTrimesh_va;
    const vb = sphereTrimesh_vb;
    const vc = sphereTrimesh_vc;
    const normal = sphereTrimesh_normal;

    for (let i = 0, N = triangles.length; i !== N; i++) {
      trimeshShape.getTriangleVertices(triangles[i], va, vb, vc);
      trimeshShape.getNormal(triangles[i], normal);
      localSpherePos.vsub(va, tmp);
      let dist = tmp.dot(normal);
      normal.scale(dist, tmp);
      localSpherePos.vsub(tmp, tmp); // tmp is now the sphere position projected to the triangle plane

      dist = tmp.distanceTo(localSpherePos);

      if (Ray.pointInTriangle(tmp, va, vb, vc) && dist < sphereShape.radius) {
        if (justTest) {
          return true;
        }

        let r = this.createContactEquation(sphereBody, trimeshBody, sphereShape, trimeshShape, rsi, rsj);
        tmp.vsub(localSpherePos, r.ni);
        r.ni.normalize();
        r.ni.scale(sphereShape.radius, r.ri);
        r.ri.vadd(spherePos, r.ri);
        r.ri.vsub(sphereBody.position, r.ri);
        Transform.pointToWorldFrame(trimeshPos, trimeshQuat, tmp, tmp);
        tmp.vsub(trimeshBody.position, r.rj);
        Transform.vectorToWorldFrame(trimeshQuat, r.ni, r.ni);
        Transform.vectorToWorldFrame(trimeshQuat, r.ri, r.ri);
        this.result.push(r);
        this.createFrictionEquationsFromContact(r, this.frictionResult);
      }
    }

    triangles.length = 0;
  }

  planeTrimesh(planeShape, trimeshShape, planePos, trimeshPos, planeQuat, trimeshQuat, planeBody, trimeshBody, rsi, rsj, justTest) {
    // Make contacts!
    const v = new Vec3();
    const normal = planeTrimesh_normal;
    normal.set(0, 0, 1);
    planeQuat.vmult(normal, normal); // Turn normal according to plane

    for (let i = 0; i < trimeshShape.vertices.length / 3; i++) {
      // Get world vertex from trimesh
      trimeshShape.getVertex(i, v); // Safe up

      const v2 = new Vec3();
      v2.copy(v);
      Transform.pointToWorldFrame(trimeshPos, trimeshQuat, v2, v); // Check plane side

      const relpos = planeTrimesh_relpos;
      v.vsub(planePos, relpos);
      const dot = normal.dot(relpos);

      if (dot <= 0.0) {
        if (justTest) {
          return true;
        }

        const r = this.createContactEquation(planeBody, trimeshBody, planeShape, trimeshShape, rsi, rsj);
        r.ni.copy(normal); // Contact normal is the plane normal
        // Get vertex position projected on plane

        const projected = planeTrimesh_projected;
        normal.scale(relpos.dot(normal), projected);
        v.vsub(projected, projected); // ri is the projected world position minus plane position

        r.ri.copy(projected);
        r.ri.vsub(planeBody.position, r.ri);
        r.rj.copy(v);
        r.rj.vsub(trimeshBody.position, r.rj); // Store result

        this.result.push(r);
        this.createFrictionEquationsFromContact(r, this.frictionResult);
      }
    }
  } // convexTrimesh(
  //   si: ConvexPolyhedron, sj: Trimesh, xi: Vec3, xj: Vec3, qi: Quaternion, qj: Quaternion,
  //   bi: Body, bj: Body, rsi?: Shape | null, rsj?: Shape | null,
  //   faceListA?: number[] | null, faceListB?: number[] | null,
  // ) {
  //   const sepAxis = convexConvex_sepAxis;
  //   if(xi.distanceTo(xj) > si.boundingSphereRadius + sj.boundingSphereRadius){
  //       return;
  //   }
  //   // Construct a temp hull for each triangle
  //   const hullB = new ConvexPolyhedron();
  //   hullB.faces = [[0,1,2]];
  //   const va = new Vec3();
  //   const vb = new Vec3();
  //   const vc = new Vec3();
  //   hullB.vertices = [
  //       va,
  //       vb,
  //       vc
  //   ];
  //   for (let i = 0; i < sj.indices.length / 3; i++) {
  //       const triangleNormal = new Vec3();
  //       sj.getNormal(i, triangleNormal);
  //       hullB.faceNormals = [triangleNormal];
  //       sj.getTriangleVertices(i, va, vb, vc);
  //       let d = si.testSepAxis(triangleNormal, hullB, xi, qi, xj, qj);
  //       if(!d){
  //           triangleNormal.scale(-1, triangleNormal);
  //           d = si.testSepAxis(triangleNormal, hullB, xi, qi, xj, qj);
  //           if(!d){
  //               continue;
  //           }
  //       }
  //       const res: ConvexPolyhedronContactPoint[] = [];
  //       const q = convexConvex_q;
  //       si.clipAgainstHull(xi,qi,hullB,xj,qj,triangleNormal,-100,100,res);
  //       for(let j = 0; j !== res.length; j++){
  //           const r = this.createContactEquation(bi,bj,si,sj,rsi,rsj),
  //               ri = r.ri,
  //               rj = r.rj;
  //           r.ni.copy(triangleNormal);
  //           r.ni.negate(r.ni);
  //           res[j].normal.negate(q);
  //           q.mult(res[j].depth, q);
  //           res[j].point.vadd(q, ri);
  //           rj.copy(res[j].point);
  //           // Contact points are in world coordinates. Transform back to relative
  //           ri.vsub(xi,ri);
  //           rj.vsub(xj,rj);
  //           // Make relative to bodies
  //           ri.vadd(xi, ri);
  //           ri.vsub(bi.position, ri);
  //           rj.vadd(xj, rj);
  //           rj.vsub(bj.position, rj);
  //           result.push(r);
  //       }
  //   }
  // }


}
const averageNormal = new Vec3();
const averageContactPointA = new Vec3();
const averageContactPointB = new Vec3();
const tmpVec1 = new Vec3();
const tmpVec2 = new Vec3();
const tmpQuat1 = new Quaternion();
const tmpQuat2 = new Quaternion();

const planeTrimesh_normal = new Vec3();
const planeTrimesh_relpos = new Vec3();
const planeTrimesh_projected = new Vec3();
const sphereTrimesh_normal = new Vec3();
const sphereTrimesh_relpos = new Vec3();
new Vec3();
const sphereTrimesh_v = new Vec3();
const sphereTrimesh_v2 = new Vec3();
const sphereTrimesh_edgeVertexA = new Vec3();
const sphereTrimesh_edgeVertexB = new Vec3();
const sphereTrimesh_edgeVector = new Vec3();
const sphereTrimesh_edgeVectorUnit = new Vec3();
const sphereTrimesh_localSpherePos = new Vec3();
const sphereTrimesh_tmp = new Vec3();
const sphereTrimesh_va = new Vec3();
const sphereTrimesh_vb = new Vec3();
const sphereTrimesh_vc = new Vec3();
const sphereTrimesh_localSphereAABB = new AABB();
const sphereTrimesh_triangles = [];
const point_on_plane_to_sphere = new Vec3();
const plane_to_sphere_ortho = new Vec3(); // See http://bulletphysics.com/Bullet/BulletFull/SphereTriangleDetector_8cpp_source.html

const pointInPolygon_edge = new Vec3();
const pointInPolygon_edge_x_normal = new Vec3();
const pointInPolygon_vtp = new Vec3();

function pointInPolygon(verts, normal, p) {
  let positiveResult = null;
  const N = verts.length;

  for (let i = 0; i !== N; i++) {
    const v = verts[i]; // Get edge to the next vertex

    const edge = pointInPolygon_edge;
    verts[(i + 1) % N].vsub(v, edge); // Get cross product between polygon normal and the edge

    const edge_x_normal = pointInPolygon_edge_x_normal; //const edge_x_normal = new Vec3();

    edge.cross(normal, edge_x_normal); // Get vector between point and current vertex

    const vertex_to_p = pointInPolygon_vtp;
    p.vsub(v, vertex_to_p); // This dot product determines which side of the edge the point is

    const r = edge_x_normal.dot(vertex_to_p); // If all such dot products have same sign, we are inside the polygon.

    if (positiveResult === null || r > 0 && positiveResult === true || r <= 0 && positiveResult === false) {
      if (positiveResult === null) {
        positiveResult = r > 0;
      }

      continue;
    } else {
      return false; // Encountered some other sign. Exit.
    }
  } // If we got here, all dot products were of the same sign.


  return true;
}

const box_to_sphere = new Vec3();
const sphereBox_ns = new Vec3();
const sphereBox_ns1 = new Vec3();
const sphereBox_ns2 = new Vec3();
const sphereBox_sides = [new Vec3(), new Vec3(), new Vec3(), new Vec3(), new Vec3(), new Vec3()];
const sphereBox_sphere_to_corner = new Vec3();
const sphereBox_side_ns = new Vec3();
const sphereBox_side_ns1 = new Vec3();
const sphereBox_side_ns2 = new Vec3();
const convex_to_sphere = new Vec3();
const sphereConvex_edge = new Vec3();
const sphereConvex_edgeUnit = new Vec3();
const sphereConvex_sphereToCorner = new Vec3();
const sphereConvex_worldCorner = new Vec3();
const sphereConvex_worldNormal = new Vec3();
const sphereConvex_worldPoint = new Vec3();
const sphereConvex_worldSpherePointClosestToPlane = new Vec3();
const sphereConvex_penetrationVec = new Vec3();
const sphereConvex_sphereToWorldPoint = new Vec3();
new Vec3();
new Vec3();
const planeConvex_v = new Vec3();
const planeConvex_normal = new Vec3();
const planeConvex_relpos = new Vec3();
const planeConvex_projected = new Vec3();
const convexConvex_sepAxis = new Vec3();
const convexConvex_q = new Vec3();
const particlePlane_normal = new Vec3();
const particlePlane_relpos = new Vec3();
const particlePlane_projected = new Vec3();
const particleSphere_normal = new Vec3(); // WIP

const cqj = new Quaternion();
const convexParticle_local = new Vec3();
new Vec3();
const convexParticle_penetratedFaceNormal = new Vec3();
const convexParticle_vertexToParticle = new Vec3();
const convexParticle_worldPenetrationVec = new Vec3();
const convexHeightfield_tmp1 = new Vec3();
const convexHeightfield_tmp2 = new Vec3();
const convexHeightfield_faceList = [0];
const sphereHeightfield_tmp1 = new Vec3();
const sphereHeightfield_tmp2 = new Vec3();

class OverlapKeeper {
  /**
   * @todo Remove useless constructor
   */
  constructor() {
    this.current = [];
    this.previous = [];
  }
  /**
   * getKey
   */


  getKey(i, j) {
    if (j < i) {
      const temp = j;
      j = i;
      i = temp;
    }

    return i << 16 | j;
  }
  /**
   * set
   */


  set(i, j) {
    // Insertion sort. This way the diff will have linear complexity.
    const key = this.getKey(i, j);
    const current = this.current;
    let index = 0;

    while (key > current[index]) {
      index++;
    }

    if (key === current[index]) {
      return; // Pair was already added
    }

    for (let j = current.length - 1; j >= index; j--) {
      current[j + 1] = current[j];
    }

    current[index] = key;
  }
  /**
   * tick
   */


  tick() {
    const tmp = this.current;
    this.current = this.previous;
    this.previous = tmp;
    this.current.length = 0;
  }
  /**
   * getDiff
   */


  getDiff(additions, removals) {
    const a = this.current;
    const b = this.previous;
    const al = a.length;
    const bl = b.length;
    let j = 0;

    for (let i = 0; i < al; i++) {
      let found = false;
      const keyA = a[i];

      while (keyA > b[j]) {
        j++;
      }

      found = keyA === b[j];

      if (!found) {
        unpackAndPush(additions, keyA);
      }
    }

    j = 0;

    for (let i = 0; i < bl; i++) {
      let found = false;
      const keyB = b[i];

      while (keyB > a[j]) {
        j++;
      }

      found = a[j] === keyB;

      if (!found) {
        unpackAndPush(removals, keyB);
      }
    }
  }

}

function unpackAndPush(array, key) {
  array.push((key & 0xffff0000) >> 16, key & 0x0000ffff);
}

const getKey = (i, j) => i < j ? `${i}-${j}` : `${j}-${i}`;
/**
 * TupleDictionary
 */


class TupleDictionary {
  constructor() {
    this.data = {
      keys: []
    };
  }

  /** get */
  get(i, j) {
    const key = getKey(i, j);
    return this.data[key];
  }
  /** set */


  set(i, j, value) {
    const key = getKey(i, j); // Check if key already exists

    if (!this.get(i, j)) {
      this.data.keys.push(key);
    }

    this.data[key] = value;
  }
  /** delete */


  delete(i, j) {
    const key = getKey(i, j);
    const index = this.data.keys.indexOf(key);

    if (index !== -1) {
      this.data.keys.splice(index, 1);
    }

    delete this.data[key];
  }
  /** reset */


  reset() {
    const data = this.data;
    const keys = data.keys;

    while (keys.length > 0) {
      const key = keys.pop();
      delete data[key];
    }
  }

}

/**
 * The physics world
 */
class World extends EventTarget {
  /**
   * Currently / last used timestep. Is set to -1 if not available. This value is updated before each internal step, which means that it is "fresh" inside event callbacks.
   */

  /**
   * Makes bodies go to sleep when they've been inactive.
   * @default false
   */

  /**
   * All the current contacts (instances of ContactEquation) in the world.
   */

  /**
   * How often to normalize quaternions. Set to 0 for every step, 1 for every second etc.. A larger value increases performance. If bodies tend to explode, set to a smaller value (zero to be sure nothing can go wrong).
   * @default 0
   */

  /**
   * Set to true to use fast quaternion normalization. It is often enough accurate to use.
   * If bodies tend to explode, set to false.
   * @default false
   */

  /**
   * The wall-clock time since simulation start.
   */

  /**
   * Number of timesteps taken since start.
   */

  /**
   * Default and last timestep sizes.
   */

  /**
   * The gravity of the world.
   */

  /**
   * Gravity to use when approximating the friction max force (mu*mass*gravity).
   * If undefined, global gravity will be used.
   * Use to enable friction in a World with a null gravity vector (no gravity).
   */

  /**
   * The broadphase algorithm to use.
   * @default NaiveBroadphase
   */

  /**
   * All bodies in this world
   */

  /**
   * True if any bodies are not sleeping, false if every body is sleeping.
   */

  /**
   * The solver algorithm to use.
   * @default GSSolver
   */

  /**
   * collisionMatrix
   */

  /**
   * CollisionMatrix from the previous step.
   */

  /**
   * All added contactmaterials.
   */

  /**
   * Used to look up a ContactMaterial given two instances of Material.
   */

  /**
   * The default material of the bodies.
   */

  /**
   * This contact material is used if no suitable contactmaterial is found for a contact.
   */

  /**
   * Time accumulator for interpolation.
   * @see https://gafferongames.com/game-physics/fix-your-timestep/
   */

  /**
   * Dispatched after a body has been added to the world.
   */

  /**
   * Dispatched after a body has been removed from the world.
   */
  constructor(options) {
    if (options === void 0) {
      options = {};
    }

    super();
    this.dt = -1;
    this.allowSleep = !!options.allowSleep;
    this.contacts = [];
    this.frictionEquations = [];
    this.quatNormalizeSkip = options.quatNormalizeSkip !== undefined ? options.quatNormalizeSkip : 0;
    this.quatNormalizeFast = options.quatNormalizeFast !== undefined ? options.quatNormalizeFast : false;
    this.time = 0.0;
    this.stepnumber = 0;
    this.default_dt = 1 / 60;
    this.nextId = 0;
    this.gravity = new Vec3();

    if (options.gravity) {
      this.gravity.copy(options.gravity);
    }

    if (options.frictionGravity) {
      this.frictionGravity = new Vec3();
      this.frictionGravity.copy(options.frictionGravity);
    }

    this.broadphase = options.broadphase !== undefined ? options.broadphase : new NaiveBroadphase();
    this.bodies = [];
    this.hasActiveBodies = false;
    this.solver = options.solver !== undefined ? options.solver : new GSSolver();
    this.constraints = [];
    this.narrowphase = new Narrowphase(this);
    this.collisionMatrix = new ArrayCollisionMatrix();
    this.collisionMatrixPrevious = new ArrayCollisionMatrix();
    this.bodyOverlapKeeper = new OverlapKeeper();
    this.shapeOverlapKeeper = new OverlapKeeper();
    this.contactmaterials = [];
    this.contactMaterialTable = new TupleDictionary();
    this.defaultMaterial = new Material('default');
    this.defaultContactMaterial = new ContactMaterial(this.defaultMaterial, this.defaultMaterial, {
      friction: 0.3,
      restitution: 0.0
    });
    this.doProfiling = false;
    this.profile = {
      solve: 0,
      makeContactConstraints: 0,
      broadphase: 0,
      integrate: 0,
      narrowphase: 0
    };
    this.accumulator = 0;
    this.subsystems = [];
    this.addBodyEvent = {
      type: 'addBody',
      body: null
    };
    this.removeBodyEvent = {
      type: 'removeBody',
      body: null
    };
    this.idToBodyMap = {};
    this.broadphase.setWorld(this);
  }
  /**
   * Get the contact material between materials m1 and m2
   * @return The contact material if it was found.
   */


  getContactMaterial(m1, m2) {
    return this.contactMaterialTable.get(m1.id, m2.id);
  }
  /**
   * Store old collision state info
   */


  collisionMatrixTick() {
    const temp = this.collisionMatrixPrevious;
    this.collisionMatrixPrevious = this.collisionMatrix;
    this.collisionMatrix = temp;
    this.collisionMatrix.reset();
    this.bodyOverlapKeeper.tick();
    this.shapeOverlapKeeper.tick();
  }
  /**
   * Add a constraint to the simulation.
   */


  addConstraint(c) {
    this.constraints.push(c);
  }
  /**
   * Removes a constraint
   */


  removeConstraint(c) {
    const idx = this.constraints.indexOf(c);

    if (idx !== -1) {
      this.constraints.splice(idx, 1);
    }
  }
  /**
   * Raycast test
   * @deprecated Use .raycastAll, .raycastClosest or .raycastAny instead.
   */


  rayTest(from, to, result) {
    if (result instanceof RaycastResult) {
      // Do raycastClosest
      this.raycastClosest(from, to, {
        skipBackfaces: true
      }, result);
    } else {
      // Do raycastAll
      this.raycastAll(from, to, {
        skipBackfaces: true
      }, result);
    }
  }
  /**
   * Ray cast against all bodies. The provided callback will be executed for each hit with a RaycastResult as single argument.
   * @return True if any body was hit.
   */


  raycastAll(from, to, options, callback) {
    if (options === void 0) {
      options = {};
    }

    options.mode = Ray.ALL;
    options.from = from;
    options.to = to;
    options.callback = callback;
    return tmpRay.intersectWorld(this, options);
  }
  /**
   * Ray cast, and stop at the first result. Note that the order is random - but the method is fast.
   * @return True if any body was hit.
   */


  raycastAny(from, to, options, result) {
    if (options === void 0) {
      options = {};
    }

    options.mode = Ray.ANY;
    options.from = from;
    options.to = to;
    options.result = result;
    return tmpRay.intersectWorld(this, options);
  }
  /**
   * Ray cast, and return information of the closest hit.
   * @return True if any body was hit.
   */


  raycastClosest(from, to, options, result) {
    if (options === void 0) {
      options = {};
    }

    options.mode = Ray.CLOSEST;
    options.from = from;
    options.to = to;
    options.result = result;
    return tmpRay.intersectWorld(this, options);
  }
  /**
   * Add a rigid body to the simulation.
   * @todo If the simulation has not yet started, why recrete and copy arrays for each body? Accumulate in dynamic arrays in this case.
   * @todo Adding an array of bodies should be possible. This would save some loops too
   */


  addBody(body) {
    if (this.bodies.includes(body)) {
      return;
    }

    body.index = this.bodies.length;
    this.bodies.push(body);
    body.world = this;
    body.initPosition.copy(body.position);
    body.initVelocity.copy(body.velocity);
    body.timeLastSleepy = this.time;

    if (body instanceof Body) {
      body.initAngularVelocity.copy(body.angularVelocity);
      body.initQuaternion.copy(body.quaternion);
    }

    this.collisionMatrix.setNumObjects(this.bodies.length);
    this.addBodyEvent.body = body;
    this.idToBodyMap[body.id] = body;
    this.dispatchEvent(this.addBodyEvent);
  }
  /**
   * Remove a rigid body from the simulation.
   */


  removeBody(body) {
    body.world = null;
    const n = this.bodies.length - 1;
    const bodies = this.bodies;
    const idx = bodies.indexOf(body);

    if (idx !== -1) {
      bodies.splice(idx, 1); // Todo: should use a garbage free method
      // Recompute index

      for (let i = 0; i !== bodies.length; i++) {
        bodies[i].index = i;
      }

      this.collisionMatrix.setNumObjects(n);
      this.removeBodyEvent.body = body;
      delete this.idToBodyMap[body.id];
      this.dispatchEvent(this.removeBodyEvent);
    }
  }

  getBodyById(id) {
    return this.idToBodyMap[id];
  }
  /**
   * @todo Make a faster map
   */


  getShapeById(id) {
    const bodies = this.bodies;

    for (let i = 0; i < bodies.length; i++) {
      const shapes = bodies[i].shapes;

      for (let j = 0; j < shapes.length; j++) {
        const shape = shapes[j];

        if (shape.id === id) {
          return shape;
        }
      }
    }

    return null;
  }
  /**
   * Adds a contact material to the World
   */


  addContactMaterial(cmat) {
    // Add contact material
    this.contactmaterials.push(cmat); // Add current contact material to the material table

    this.contactMaterialTable.set(cmat.materials[0].id, cmat.materials[1].id, cmat);
  }
  /**
   * Removes a contact material from the World.
   */


  removeContactMaterial(cmat) {
    const idx = this.contactmaterials.indexOf(cmat);

    if (idx === -1) {
      return;
    }

    this.contactmaterials.splice(idx, 1);
    this.contactMaterialTable.delete(cmat.materials[0].id, cmat.materials[1].id);
  }
  /**
   * Step the simulation forward keeping track of last called time
   * to be able to step the world at a fixed rate, independently of framerate.
   *
   * @param dt The fixed time step size to use (default: 1 / 60).
   * @param maxSubSteps Maximum number of fixed steps to take per function call (default: 10).
   * @see https://gafferongames.com/post/fix_your_timestep/
   * @example
   *     // Run the simulation independently of framerate every 1 / 60 ms
   *     world.fixedStep()
   */


  fixedStep(dt, maxSubSteps) {
    if (dt === void 0) {
      dt = 1 / 60;
    }

    if (maxSubSteps === void 0) {
      maxSubSteps = 10;
    }

    const time = performance.now() / 1000; // seconds

    if (!this.lastCallTime) {
      this.step(dt, undefined, maxSubSteps);
    } else {
      const timeSinceLastCalled = time - this.lastCallTime;
      this.step(dt, timeSinceLastCalled, maxSubSteps);
    }

    this.lastCallTime = time;
  }
  /**
   * Step the physics world forward in time.
   *
   * There are two modes. The simple mode is fixed timestepping without interpolation. In this case you only use the first argument. The second case uses interpolation. In that you also provide the time since the function was last used, as well as the maximum fixed timesteps to take.
   *
   * @param dt The fixed time step size to use.
   * @param timeSinceLastCalled The time elapsed since the function was last called.
   * @param maxSubSteps Maximum number of fixed steps to take per function call (default: 10).
   * @see https://web.archive.org/web/20180426154531/http://bulletphysics.org/mediawiki-1.5.8/index.php/Stepping_The_World#What_do_the_parameters_to_btDynamicsWorld::stepSimulation_mean.3F
   * @example
   *     // fixed timestepping without interpolation
   *     world.step(1 / 60)
   */


  step(dt, timeSinceLastCalled, maxSubSteps) {
    if (maxSubSteps === void 0) {
      maxSubSteps = 10;
    }

    if (timeSinceLastCalled === undefined) {
      // Fixed, simple stepping
      this.internalStep(dt); // Increment time

      this.time += dt;
    } else {
      this.accumulator += timeSinceLastCalled;
      const t0 = performance.now();
      let substeps = 0;

      while (this.accumulator >= dt && substeps < maxSubSteps) {
        // Do fixed steps to catch up
        this.internalStep(dt);
        this.accumulator -= dt;
        substeps++;

        if (performance.now() - t0 > dt * 1000) {
          // The framerate is not interactive anymore.
          // We are below the target framerate.
          // Better bail out.
          break;
        }
      } // Remove the excess accumulator, since we may not
      // have had enough substeps available to catch up


      this.accumulator = this.accumulator % dt;
      const t = this.accumulator / dt;

      for (let j = 0; j !== this.bodies.length; j++) {
        const b = this.bodies[j];
        b.previousPosition.lerp(b.position, t, b.interpolatedPosition);
        b.previousQuaternion.slerp(b.quaternion, t, b.interpolatedQuaternion);
        b.previousQuaternion.normalize();
      }

      this.time += timeSinceLastCalled;
    }
  }

  internalStep(dt) {
    this.dt = dt;
    const contacts = this.contacts;
    const p1 = World_step_p1;
    const p2 = World_step_p2;
    const N = this.bodies.length;
    const bodies = this.bodies;
    const solver = this.solver;
    const gravity = this.gravity;
    const doProfiling = this.doProfiling;
    const profile = this.profile;
    const DYNAMIC = Body.DYNAMIC;
    let profilingStart = -Infinity;
    const constraints = this.constraints;
    const frictionEquationPool = World_step_frictionEquationPool;
    gravity.length();
    const gx = gravity.x;
    const gy = gravity.y;
    const gz = gravity.z;
    let i = 0;

    if (doProfiling) {
      profilingStart = performance.now();
    } // Add gravity to all objects


    for (i = 0; i !== N; i++) {
      const bi = bodies[i];

      if (bi.type === DYNAMIC) {
        // Only for dynamic bodies
        const f = bi.force;
        const m = bi.mass;
        f.x += m * gx;
        f.y += m * gy;
        f.z += m * gz;
      }
    } // Update subsystems


    for (let i = 0, Nsubsystems = this.subsystems.length; i !== Nsubsystems; i++) {
      this.subsystems[i].update();
    } // Collision detection


    if (doProfiling) {
      profilingStart = performance.now();
    }

    p1.length = 0; // Clean up pair arrays from last step

    p2.length = 0;
    this.broadphase.collisionPairs(this, p1, p2);

    if (doProfiling) {
      profile.broadphase = performance.now() - profilingStart;
    } // Remove constrained pairs with collideConnected == false


    let Nconstraints = constraints.length;

    for (i = 0; i !== Nconstraints; i++) {
      const c = constraints[i];

      if (!c.collideConnected) {
        for (let j = p1.length - 1; j >= 0; j -= 1) {
          if (c.bodyA === p1[j] && c.bodyB === p2[j] || c.bodyB === p1[j] && c.bodyA === p2[j]) {
            p1.splice(j, 1);
            p2.splice(j, 1);
          }
        }
      }
    }

    this.collisionMatrixTick(); // Generate contacts

    if (doProfiling) {
      profilingStart = performance.now();
    }

    const oldcontacts = World_step_oldContacts;
    const NoldContacts = contacts.length;

    for (i = 0; i !== NoldContacts; i++) {
      oldcontacts.push(contacts[i]);
    }

    contacts.length = 0; // Transfer FrictionEquation from current list to the pool for reuse

    const NoldFrictionEquations = this.frictionEquations.length;

    for (i = 0; i !== NoldFrictionEquations; i++) {
      frictionEquationPool.push(this.frictionEquations[i]);
    }

    this.frictionEquations.length = 0;
    this.narrowphase.getContacts(p1, p2, this, contacts, oldcontacts, // To be reused
    this.frictionEquations, frictionEquationPool);

    if (doProfiling) {
      profile.narrowphase = performance.now() - profilingStart;
    } // Loop over all collisions


    if (doProfiling) {
      profilingStart = performance.now();
    } // Add all friction eqs


    for (i = 0; i < this.frictionEquations.length; i++) {
      solver.addEquation(this.frictionEquations[i]);
    }

    const ncontacts = contacts.length;

    for (let k = 0; k !== ncontacts; k++) {
      // Current contact
      const c = contacts[k]; // Get current collision indeces

      const bi = c.bi;
      const bj = c.bj;
      const si = c.si;
      const sj = c.sj; // Get collision properties

      let cm;

      if (bi.material && bj.material) {
        cm = this.getContactMaterial(bi.material, bj.material) || this.defaultContactMaterial;
      } else {
        cm = this.defaultContactMaterial;
      } // c.enabled = bi.collisionResponse && bj.collisionResponse && si.collisionResponse && sj.collisionResponse;


      cm.friction; // c.restitution = cm.restitution;
      // If friction or restitution were specified in the material, use them

      if (bi.material && bj.material) {
        if (bi.material.friction >= 0 && bj.material.friction >= 0) {
          bi.material.friction * bj.material.friction;
        }

        if (bi.material.restitution >= 0 && bj.material.restitution >= 0) {
          c.restitution = bi.material.restitution * bj.material.restitution;
        }
      } // c.setSpookParams(
      //           cm.contactEquationStiffness,
      //           cm.contactEquationRelaxation,
      //           dt
      //       );


      solver.addEquation(c); // // Add friction constraint equation
      // if(mu > 0){
      // 	// Create 2 tangent equations
      // 	const mug = mu * gnorm;
      // 	const reducedMass = (bi.invMass + bj.invMass);
      // 	if(reducedMass > 0){
      // 		reducedMass = 1/reducedMass;
      // 	}
      // 	const pool = frictionEquationPool;
      // 	const c1 = pool.length ? pool.pop() : new FrictionEquation(bi,bj,mug*reducedMass);
      // 	const c2 = pool.length ? pool.pop() : new FrictionEquation(bi,bj,mug*reducedMass);
      // 	this.frictionEquations.push(c1, c2);
      // 	c1.bi = c2.bi = bi;
      // 	c1.bj = c2.bj = bj;
      // 	c1.minForce = c2.minForce = -mug*reducedMass;
      // 	c1.maxForce = c2.maxForce = mug*reducedMass;
      // 	// Copy over the relative vectors
      // 	c1.ri.copy(c.ri);
      // 	c1.rj.copy(c.rj);
      // 	c2.ri.copy(c.ri);
      // 	c2.rj.copy(c.rj);
      // 	// Construct tangents
      // 	c.ni.tangents(c1.t, c2.t);
      //           // Set spook params
      //           c1.setSpookParams(cm.frictionEquationStiffness, cm.frictionEquationRelaxation, dt);
      //           c2.setSpookParams(cm.frictionEquationStiffness, cm.frictionEquationRelaxation, dt);
      //           c1.enabled = c2.enabled = c.enabled;
      // 	// Add equations to solver
      // 	solver.addEquation(c1);
      // 	solver.addEquation(c2);
      // }

      if (bi.allowSleep && bi.type === Body.DYNAMIC && bi.sleepState === Body.SLEEPING && bj.sleepState === Body.AWAKE && bj.type !== Body.STATIC) {
        const speedSquaredB = bj.velocity.lengthSquared() + bj.angularVelocity.lengthSquared();
        const speedLimitSquaredB = bj.sleepSpeedLimit ** 2;

        if (speedSquaredB >= speedLimitSquaredB * 2) {
          bi.wakeUpAfterNarrowphase = true;
        }
      }

      if (bj.allowSleep && bj.type === Body.DYNAMIC && bj.sleepState === Body.SLEEPING && bi.sleepState === Body.AWAKE && bi.type !== Body.STATIC) {
        const speedSquaredA = bi.velocity.lengthSquared() + bi.angularVelocity.lengthSquared();
        const speedLimitSquaredA = bi.sleepSpeedLimit ** 2;

        if (speedSquaredA >= speedLimitSquaredA * 2) {
          bj.wakeUpAfterNarrowphase = true;
        }
      } // Now we know that i and j are in contact. Set collision matrix state


      this.collisionMatrix.set(bi, bj, true);

      if (!this.collisionMatrixPrevious.get(bi, bj)) {
        // First contact!
        // We reuse the collideEvent object, otherwise we will end up creating new objects for each new contact, even if there's no event listener attached.
        World_step_collideEvent.body = bj;
        World_step_collideEvent.contact = c;
        bi.dispatchEvent(World_step_collideEvent);
        World_step_collideEvent.body = bi;
        bj.dispatchEvent(World_step_collideEvent);
      }

      this.bodyOverlapKeeper.set(bi.id, bj.id);
      this.shapeOverlapKeeper.set(si.id, sj.id);
    }

    this.emitContactEvents();

    if (doProfiling) {
      profile.makeContactConstraints = performance.now() - profilingStart;
      profilingStart = performance.now();
    } // Wake up bodies


    for (i = 0; i !== N; i++) {
      const bi = bodies[i];

      if (bi.wakeUpAfterNarrowphase) {
        bi.wakeUp();
        bi.wakeUpAfterNarrowphase = false;
      }
    } // Add user-added constraints


    Nconstraints = constraints.length;

    for (i = 0; i !== Nconstraints; i++) {
      const c = constraints[i];
      c.update();

      for (let j = 0, Neq = c.equations.length; j !== Neq; j++) {
        const eq = c.equations[j];
        solver.addEquation(eq);
      }
    } // Solve the constrained system


    solver.solve(dt, this);

    if (doProfiling) {
      profile.solve = performance.now() - profilingStart;
    } // Remove all contacts from solver


    solver.removeAllEquations(); // Apply damping, see http://code.google.com/p/bullet/issues/detail?id=74 for details

    const pow = Math.pow;

    for (i = 0; i !== N; i++) {
      const bi = bodies[i];

      if (bi.type & DYNAMIC) {
        // Only for dynamic bodies
        const ld = pow(1.0 - bi.linearDamping, dt);
        const v = bi.velocity;
        v.scale(ld, v);
        const av = bi.angularVelocity;

        if (av) {
          const ad = pow(1.0 - bi.angularDamping, dt);
          av.scale(ad, av);
        }
      }
    }

    this.dispatchEvent(World_step_preStepEvent); // Leap frog
    // vnew = v + h*f/m
    // xnew = x + h*vnew

    if (doProfiling) {
      profilingStart = performance.now();
    }

    const stepnumber = this.stepnumber;
    const quatNormalize = stepnumber % (this.quatNormalizeSkip + 1) === 0;
    const quatNormalizeFast = this.quatNormalizeFast;

    for (i = 0; i !== N; i++) {
      bodies[i].integrate(dt, quatNormalize, quatNormalizeFast);
    }

    this.clearForces();
    this.broadphase.dirty = true;

    if (doProfiling) {
      profile.integrate = performance.now() - profilingStart;
    } // Update step number


    this.stepnumber += 1;
    this.dispatchEvent(World_step_postStepEvent); // Sleeping update

    let hasActiveBodies = true;

    if (this.allowSleep) {
      hasActiveBodies = false;

      for (i = 0; i !== N; i++) {
        const bi = bodies[i];
        bi.sleepTick(this.time);

        if (bi.sleepState !== Body.SLEEPING) {
          hasActiveBodies = true;
        }
      }
    }

    this.hasActiveBodies = hasActiveBodies;
  }

  emitContactEvents() {
    const hasBeginContact = this.hasAnyEventListener('beginContact');
    const hasEndContact = this.hasAnyEventListener('endContact');

    if (hasBeginContact || hasEndContact) {
      this.bodyOverlapKeeper.getDiff(additions, removals);
    }

    if (hasBeginContact) {
      for (let i = 0, l = additions.length; i < l; i += 2) {
        beginContactEvent.bodyA = this.getBodyById(additions[i]);
        beginContactEvent.bodyB = this.getBodyById(additions[i + 1]);
        this.dispatchEvent(beginContactEvent);
      }

      beginContactEvent.bodyA = beginContactEvent.bodyB = null;
    }

    if (hasEndContact) {
      for (let i = 0, l = removals.length; i < l; i += 2) {
        endContactEvent.bodyA = this.getBodyById(removals[i]);
        endContactEvent.bodyB = this.getBodyById(removals[i + 1]);
        this.dispatchEvent(endContactEvent);
      }

      endContactEvent.bodyA = endContactEvent.bodyB = null;
    }

    additions.length = removals.length = 0;
    const hasBeginShapeContact = this.hasAnyEventListener('beginShapeContact');
    const hasEndShapeContact = this.hasAnyEventListener('endShapeContact');

    if (hasBeginShapeContact || hasEndShapeContact) {
      this.shapeOverlapKeeper.getDiff(additions, removals);
    }

    if (hasBeginShapeContact) {
      for (let i = 0, l = additions.length; i < l; i += 2) {
        const shapeA = this.getShapeById(additions[i]);
        const shapeB = this.getShapeById(additions[i + 1]);
        beginShapeContactEvent.shapeA = shapeA;
        beginShapeContactEvent.shapeB = shapeB;
        if (shapeA) beginShapeContactEvent.bodyA = shapeA.body;
        if (shapeB) beginShapeContactEvent.bodyB = shapeB.body;
        this.dispatchEvent(beginShapeContactEvent);
      }

      beginShapeContactEvent.bodyA = beginShapeContactEvent.bodyB = beginShapeContactEvent.shapeA = beginShapeContactEvent.shapeB = null;
    }

    if (hasEndShapeContact) {
      for (let i = 0, l = removals.length; i < l; i += 2) {
        const shapeA = this.getShapeById(removals[i]);
        const shapeB = this.getShapeById(removals[i + 1]);
        endShapeContactEvent.shapeA = shapeA;
        endShapeContactEvent.shapeB = shapeB;
        if (shapeA) endShapeContactEvent.bodyA = shapeA.body;
        if (shapeB) endShapeContactEvent.bodyB = shapeB.body;
        this.dispatchEvent(endShapeContactEvent);
      }

      endShapeContactEvent.bodyA = endShapeContactEvent.bodyB = endShapeContactEvent.shapeA = endShapeContactEvent.shapeB = null;
    }
  }
  /**
   * Sets all body forces in the world to zero.
   */


  clearForces() {
    const bodies = this.bodies;
    const N = bodies.length;

    for (let i = 0; i !== N; i++) {
      const b = bodies[i];
      b.force;
      b.torque;
      b.force.set(0, 0, 0);
      b.torque.set(0, 0, 0);
    }
  }

} // Temp stuff

new AABB();
const tmpRay = new Ray(); // performance.now() fallback on Date.now()

const performance = require('perf_hooks') && require('perf_hooks').performance || {};

if (!performance.now) {
  let nowOffset = Date.now();

  if (performance.timing && performance.timing.navigationStart) {
    nowOffset = performance.timing.navigationStart;
  }

  performance.now = () => Date.now() - nowOffset;
}

new Vec3(); // Dispatched after the world has stepped forward in time.
// Reusable event objects to save memory.

const World_step_postStepEvent = {
  type: 'postStep'
}; // Dispatched before the world steps forward in time.

const World_step_preStepEvent = {
  type: 'preStep'
};
const World_step_collideEvent = {
  type: Body.COLLIDE_EVENT_NAME,
  body: null,
  contact: null
}; // Pools for unused objects

const World_step_oldContacts = [];
const World_step_frictionEquationPool = []; // Reusable arrays for collision pairs

const World_step_p1 = [];
const World_step_p2 = []; // Stuff for emitContactEvents

const additions = [];
const removals = [];
const beginContactEvent = {
  type: 'beginContact',
  bodyA: null,
  bodyB: null
};
const endContactEvent = {
  type: 'endContact',
  bodyA: null,
  bodyB: null
};
const beginShapeContactEvent = {
  type: 'beginShapeContact',
  bodyA: null,
  bodyB: null,
  shapeA: null,
  shapeB: null
};
const endShapeContactEvent = {
  type: 'endShapeContact',
  bodyA: null,
  bodyB: null,
  shapeA: null,
  shapeB: null
};

exports.AABB = AABB;
exports.ArrayCollisionMatrix = ArrayCollisionMatrix;
exports.BODY_SLEEP_STATES = BODY_SLEEP_STATES;
exports.BODY_TYPES = BODY_TYPES;
exports.Body = Body;
exports.Box = Box;
exports.Broadphase = Broadphase;
exports.COLLISION_TYPES = COLLISION_TYPES;
exports.ConeTwistConstraint = ConeTwistConstraint;
exports.Constraint = Constraint;
exports.ContactEquation = ContactEquation;
exports.ContactMaterial = ContactMaterial;
exports.ConvexPolyhedron = ConvexPolyhedron;
exports.Cylinder = Cylinder;
exports.DistanceConstraint = DistanceConstraint;
exports.Equation = Equation;
exports.EventTarget = EventTarget;
exports.FrictionEquation = FrictionEquation;
exports.GSSolver = GSSolver;
exports.GridBroadphase = GridBroadphase;
exports.Heightfield = Heightfield;
exports.HingeConstraint = HingeConstraint;
exports.JacobianElement = JacobianElement;
exports.LockConstraint = LockConstraint;
exports.Mat3 = Mat3;
exports.Material = Material;
exports.NaiveBroadphase = NaiveBroadphase;
exports.Narrowphase = Narrowphase;
exports.ObjectCollisionMatrix = ObjectCollisionMatrix;
exports.Particle = Particle;
exports.Plane = Plane;
exports.PointToPointConstraint = PointToPointConstraint;
exports.Pool = Pool;
exports.Quaternion = Quaternion;
exports.RAY_MODES = RAY_MODES;
exports.Ray = Ray;
exports.RaycastResult = RaycastResult;
exports.RaycastVehicle = RaycastVehicle;
exports.RigidVehicle = RigidVehicle;
exports.RotationalEquation = RotationalEquation;
exports.RotationalMotorEquation = RotationalMotorEquation;
exports.SAPBroadphase = SAPBroadphase;
exports.SHAPE_TYPES = SHAPE_TYPES;
exports.SPHSystem = SPHSystem;
exports.Shape = Shape;
exports.Solver = Solver;
exports.Sphere = Sphere;
exports.SplitSolver = SplitSolver;
exports.Spring = Spring;
exports.Transform = Transform;
exports.Trimesh = Trimesh;
exports.Vec3 = Vec3;
exports.Vec3Pool = Vec3Pool;
exports.WheelInfo = WheelInfo;
exports.World = World;

return exports})({},()=>({performance:globalThis.performance}));
/**
 * Waijing Procedural SVG Engine (v1.0.0)
 * Deterministic, zero-dependency vector generator for artist-friendly, zero-AI-art UIs.
 * Supports UMD / Browser global (window.WaijingSVG) and ES Module usage.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.WaijingSVG = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  function hashStr(str) {
    let h = 2166136261;
    const s = String(str || "waijing");
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function makeRng(seedStr) {
    let s = hashStr(seedStr) || 1;
    return function () {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  /**
   * Generate a 5x5 symmetric seal / stamp avatar SVG from any string seed.
   */
  function createSealSvg(seed, options) {
    const opts = Object.assign({ size: 44, cells: 5, pad: 6, threshold: 0.42 }, options);
    const rng = makeRng(seed);
    const step = (opts.size - opts.pad * 2) / opts.cells;
    let rects = "";

    for (let y = 0; y < opts.cells; y++) {
      for (let x = 0; x < Math.ceil(opts.cells / 2); x++) {
        if (rng() > opts.threshold) {
          const rx = opts.pad + x * step;
          const ry = opts.pad + y * step;
          const mx = opts.pad + (opts.cells - 1 - x) * step;
          const w = Math.max(1, step - 1).toFixed(1);
          rects += `<rect x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${w}" height="${w}" fill="currentColor" rx="0.8"/>`;
          if (mx !== rx) {
            rects += `<rect x="${mx.toFixed(1)}" y="${ry.toFixed(1)}" width="${w}" height="${w}" fill="currentColor" rx="0.8"/>`;
          }
        }
      }
    }

    return `<svg width="${opts.size}" height="${opts.size}" viewBox="0 0 ${opts.size} ${opts.size}" xmlns="http://www.w3.org/2000/svg" style="color:var(--ink-primary,#1e1d1a);display:block;">
  <rect x="1.5" y="1.5" width="${opts.size - 3}" height="${opts.size - 3}" fill="none" stroke="var(--accent,#962b26)" stroke-width="1.2" rx="3"/>
  ${rects}
</svg>`;
  }

  /**
   * Generate a procedural Lissajous tarot/specimen linework sigil with radial ticks and subtle hand-drawn jitter.
   */
  function createSigilSvg(seed, options) {
    const opts = Object.assign({ size: 120, loops: 4, jitter: 2, rays: 8 }, options);
    const rng = makeRng(seed);
    const cx = opts.size / 2;
    const cy = opts.size / 2;
    const r = opts.size * 0.34;
    const fx = 1 + Math.floor(rng() * Math.max(1, opts.loops));
    const fy = 2 + Math.floor(rng() * Math.max(1, opts.loops));
    const phase = rng() * Math.PI;
    const steps = 110;
    let d = "";

    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI * 2;
      const jx = (rng() - 0.5) * opts.jitter;
      const jy = (rng() - 0.5) * opts.jitter;
      const x = cx + Math.sin(fx * t + phase) * r + jx;
      const y = cy + Math.cos(fy * t) * r * 0.85 + jy;
      d += (i === 0 ? "M" : "L") + x.toFixed(1) + "," + y.toFixed(1) + " ";
    }

    let rayMarkup = "";
    for (let a = 0; a < opts.rays; a++) {
      const ang = (a / opts.rays) * Math.PI * 2;
      const x1 = cx + Math.cos(ang) * (r * 1.12);
      const y1 = cy + Math.sin(ang) * (r * 1.12);
      const x2 = cx + Math.cos(ang) * (r * 1.28);
      const y2 = cy + Math.sin(ang) * (r * 1.28);
      rayMarkup += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="var(--rule-strong,#333)" stroke-width="1" stroke-dasharray="2 2"/>`;
    }

    return `<svg width="${opts.size}" height="${opts.size}" viewBox="0 0 ${opts.size} ${opts.size}" xmlns="http://www.w3.org/2000/svg" style="display:block;margin:0 auto;">
  ${rayMarkup}
  <line x1="${cx}" y1="${(cy - r * 1.15).toFixed(1)}" x2="${cx}" y2="${(cy + r * 1.15).toFixed(1)}" stroke="var(--accent,#962b26)" stroke-width="1.6"/>
  <circle cx="${cx}" cy="${(cy - r * 0.85).toFixed(1)}" r="2.5" fill="var(--bg-surface,#f3f0e9)" stroke="var(--accent,#962b26)" stroke-width="1.2"/>
  <path d="${d} Z" fill="none" stroke="var(--ink-primary,#1e1d1a)" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
  }

  return { hashStr, makeRng, createSealSvg, createSigilSvg };
});

const roomAppearanceKey = 'wm/panel/appearance'
const roomAppearanceOptions = [['obsidian','暗色石板'],['paper','宣纸'],['black-chapter','黑之章']]

function roomPreference(key,fallback){
 try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}
}
function saveRoomPreference(key,value){
 try{localStorage.setItem(key,JSON.stringify(value))}catch{}
}
function applyRoomAppearance(value=roomPreference(roomAppearanceKey,{}).theme){
 const root=document.documentElement
 if(root.classList.contains('mapFX'))return
 const theme=roomAppearanceOptions.some(([id])=>id===value)?value:'obsidian'
 root.dataset.wjTheme=theme
 root.dataset.theme=theme==='paper'?'paper':'night'
 document.querySelectorAll('select[data-room-look="theme"]').forEach(input=>input.value=theme)
}
function roomAppearanceControls(){
 const block=document.createElement('details')
 block.className='roomAppearance'
 const summary=document.createElement('summary')
 summary.textContent='外观'
 const settings=document.createElement('div')
 settings.className='roomAppearanceSettings'
 const label=document.createElement('label')
 label.textContent='配色'
 const input=document.createElement('select')
 input.dataset.roomLook='theme'
 roomAppearanceOptions.forEach(([id,name])=>input.add(new Option(name,id)))
 input.value=document.documentElement.dataset.wjTheme
 input.onchange=()=>{
  saveRoomPreference(roomAppearanceKey,{theme:input.value})
  applyRoomAppearance(input.value)
 }
 label.append(input)
 settings.append(label)
 block.append(summary,settings)
 block.addEventListener('keydown',event=>{
  if(event.key!=='Escape'||!block.open)return
  event.stopPropagation()
  block.open=false
  summary.focus()
 })
 return block
}

const roomSplitBreakpoint=920
const roomMinPane=200
const roomMaxPane=520
const roomMapClearance=360
const roomPaneKey=side=>'wm/panel/width/'+side
const clampRoomPane=(width,max=roomMaxPane)=>Math.max(roomMinPane,Math.min(roomMaxPane,max,width))

function roomPaneSizes(viewportWidth){
 const target=clampRoomPane(Math.floor((viewportWidth-390)*.31))
 const get=side=>clampRoomPane(Number(roomPreference(roomPaneKey(side),target))||target)
 const left=get('left'),right=get('right')
 if(viewportWidth<=roomSplitBreakpoint)return {width:clampRoomPane(left,viewportWidth-24),rightWidth:right}
 const extra=left+right-2*roomMinPane
 const shrink=extra ? Math.max(0,Math.min(1,(viewportWidth-roomMapClearance-2*roomMinPane)/extra)) : 1
 return {
  width:Math.floor(roomMinPane+(left-roomMinPane)*shrink),
  rightWidth:Math.floor(roomMinPane+(right-roomMinPane)*shrink),
 }
}

function roomResizeHandle(side,resize){
 const handle=document.createElement('span')
 handle.className='roomGutter'
 handle.tabIndex=0
 handle.setAttribute('role','separator')
 handle.setAttribute('aria-orientation','vertical')
 handle.setAttribute('aria-label',side==='left'?'调整左栏宽度':'调整右栏宽度')
 handle.title='拖动调整栏宽'
 const sign=side==='left'?1:-1
 let drag
 handle.onpointerdown=event=>{
  if(event.button!==0||drag)return
  drag={id:event.pointerId,x:event.screenX}
  handle.setPointerCapture(event.pointerId)
  handle.classList.add('active')
 }
 handle.onpointerup=event=>{
  if(drag?.id!==event.pointerId)return
  const delta=Math.round((event.screenX-drag.x)*sign)
  if(delta)resize(delta)
 }
 handle.onlostpointercapture=()=>{
  drag=null
  handle.classList.remove('active')
 }
 handle.onkeydown=event=>{
  if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return
  event.preventDefault()
  if(event.repeat)return
  resize((event.key==='ArrowRight'?1:-1)*sign*(event.shiftKey?40:10))
 }
 return handle
}

applyRoomAppearance()
window.addEventListener('storage',event=>{if(event.key===roomAppearanceKey)applyRoomAppearance()})

// Original scene effects. Only parameters travel between clients.
const climateTypes=['关闭','雨幕','落雪','灰烬','花潮','尘风','云影']
function skyConfig(v){
 if(!v||!climateTypes.includes(v.kind)||v.kind==='关闭')return null
 const limit=(n,max)=>Math.max(0,Math.min(max,Number(n)||0))
 return {official:!!(v.official&&v.map&&!v.screen),kind:v.kind,angle:limit(v.angle,360),wind:limit(v.wind,100),density:limit(v.density,100),
  map:typeof v.map==='string'?v.map.slice(0,80):'',screen:!!v.screen}
}
function weatherVector(s){
 const a=s.angle*Math.PI/180
 return [Math.cos(a),Math.sin(a)]
}
function paintFront(c,w,h,s,now){
 if(!s?.density||!w||!h)return
 const [dx,dy]=weatherVector(s),kind=climateTypes.indexOf(s.kind),t=now*.001*s.wind/50
 const wrap=(a,b)=>a-b*Math.floor(a/b)
 c.save()
 if(kind===6){
  for(let j=0;j<9;j++){
   const x=wrap(j*531+t*dx*42,w*2)-w*.5,y=wrap(j*247+t*dy*42,h*2)-h*.5
   const g=c.createRadialGradient(x,y,0,x,y,w*.36)
   g.addColorStop(0,'#10172b');g.addColorStop(1,'#10172b00')
   c.globalAlpha=s.density*.006;c.fillStyle=g;c.fillRect(0,0,w,h)
  }
 }else{
  const count=Math.min(960,Math.ceil(w*h/2900*s.density/65))
  for(let j=1;j<=count;j++){
   const z=.35+wrap(Math.sin(j*73)*751,1),v=t*z*[0,540,62,91,84,170][kind]
   const x=wrap(Math.sin(132*j)*18333+dx*v+(kind===1?0:12*Math.sin(j+t)),w+32)-16
   const y=wrap(Math.cos(j*39)*16273+dy*v,h+32)-16
   c.globalAlpha=z*(kind===1?.31:.58)
   c.fillStyle=c.strokeStyle=['','#c6e1ff','#f5f9ff','#ff9148','#f2baba','#e9c18f'][kind]
   c.beginPath()
   if(kind===1){c.lineWidth=z;c.moveTo(x,y);c.lineTo(x+dx*z*17,y+dy*z*17);c.stroke()}
   else{c.ellipse(x,y,z*(kind===4?5:2.2),z*(kind===5?.75:1.8),j+t,0,Math.PI*2);c.fill()}
  }
 }
 c.restore()
}
// SkSL attachment, in map coordinates. Output is premultiplied.
const frontShader=`
uniform float time;
uniform float2 size;
uniform float2 drift;
uniform float power;
uniform float cover;
uniform float mode;
float salt(float2 p){return fract(sin(dot(p,float2(27.13,67.81)))*9137.21);}
float grain(float2 uv,float depth){
 float2 cell=uv*depth-drift*time*power*depth;
 float2 id=floor(cell);
 float u=salt(id);
 float2 q=fract(cell)-0.5;
 if(mode>5.5)return 0.45+0.25*sin(uv.x*depth+sin(uv.y*1.4)-time*power*drift.x)+0.25*cos(uv.y*depth-time*power*drift.y);
 q-=float2(u-.5,salt(id+6.1)-.5)*.55;
 if(mode>1.5)q.x+=0.1*sin(time*power+u*60.);
 float2 axis=mode>3.5&&mode<4.5?float2(cos(time*power+u*20.),sin(time*power+u*20.)):drift;
 float2 r=float2(dot(q,axis),dot(q,float2(-axis.y,axis.x)));
 float2 reach=mode<1.5?float2(.198,.012):mode>3.5?float2(.072,.026):float2(.033);
 return (1.-smoothstep(.45,1.,length(r/reach)))*step(u,cover)*(.52+.48*salt(id+3.));
}
half4 main(float2 coord){
 float2 p=coord/(mode>5.5?560.:min(180.,max(65.,size.y*.044)));
 float a=grain(p,.87)+grain(p+7.,1.52);
 float3 ink=mode<1.5?float3(.72,.86,1.):mode<2.5?float3(.97,.99,1.):mode<3.5?float3(1.,.48,.19):mode<4.5?float3(1.,.69,.71):mode<5.5?float3(.92,.71,.47):float3(.05,.06,.14);
 a=clamp(a*(mode>5.5?.38*cover:mode<1.5?.55:.9),0.,1.);
 return half4(ink*a,a);
}`
function localClimate(obr,buildEffect,warn){
 const key='cn.westmarch/front',api=obr.scene.local
 let regions=[],maps=[],wanted=null,last='',queue=Promise.resolve(),revision=0
 function sync(force=false){
  const s=wanted,m=s?.map?maps.find(t=>t.id===s.map):maps[0]
  const active=!!(s?.density&&!s.official&&!s.screen&&m)
  const sig=JSON.stringify(active?[s,m.id,m.position,m.rotation]:null)
  if(!force&&sig===last)return queue
  last=sig
  const rev=++revision
  queue=queue.then(async()=>{
   if(rev!==revision||!await obr.scene.isReady())return
   const old=(await api.getItems()).filter(t=>t.metadata?.[key]===true)
   if(rev!==revision)return
   if(old.length)await api.deleteItems(old.map(t=>t.id))
   if(!active||rev!==revision)return
   const [x,y]=weatherVector(s),mode=climateTypes.indexOf(s.kind)
   const effect=buildEffect().attachedTo(m.id).effectType('ATTACHMENT').position(m.position)
    .rotation(m.rotation||0).locked(true).disableHit(true).disableAttachmentBehavior(['COPY'])
    .disableAutoZIndex(true).layer('RULER').zIndex(0).metadata({[key]:true}).sksl(frontShader)
    .uniforms([{name:'drift',value:{x,y}},{name:'power',value:s.wind/50*[0,4,.48,.71,.59,1.3,.16][mode]},
      {name:'cover',value:s.density/100},{name:'mode',value:mode}]).build()
   await api.addItems([effect])
  }).catch(()=>{last='';warn('地图天气加载失败，可切换到「画面」再布景')})
  return queue
 }
 function collect(items){
  regions=items.filter(t=>t.layer==='FOG'&&t.visible!==false)
  maps=items.filter(t=>t.type==='IMAGE'&&t.layer==='MAP'&&t.visible!==false).sort((a,b)=>(b.zIndex||0)-(a.zIndex||0)||a.id.localeCompare(b.id))
  sync()
 }
 window.addEventListener('pagehide',()=>{wanted=null;sync(true)})
 return {collect,choices:()=>[...maps,...regions].map(m=>[m.id,m.name||'地图',m.metadata?.[nativeSkyKey],m.layer]),set(s){wanted=skyConfig(s);return sync()},reset(){regions=[];maps=[];wanted=null;return sync(true)}}
}
const emberModes={'火矢':'fire_bolt','雷震':'thunderwave','焰爆':'fireball.explosion'}
function emberPacket(mode,actor,target){
 const point=p=>({x:p.x,y:p.y})
 if(!Object.hasOwn(emberModes,mode)||!Number.isFinite(target?.x+target?.y))throw Error('请指定目标棋子')
 const bolt=mode==='火矢'
 if(bolt&&(!Number.isFinite(actor?.x+actor?.y)||actor.x===target.x&&actor.y===target.y))throw Error('火矢需要不同的起点和目标')
 return {instructions:[{type:'effect',id:emberModes[mode],loops:1,duration:bolt?1200:1450,
  effectProperties:bolt?{source:point(actor),destination:point(target),copies:1}:{source:point(target),size:3,rotation:0}}]}
}
// A short recoil on the local banner. Never move a shared scene item.
function recoilOffset(a,b,age){
 const t=(age-1430)/420
 if(t<=0||t>=1||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return [0,0]
 const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1
 const d=Math.min(19,len*.14)*Math.sin(t*Math.PI)*(1-t)**3*3.9
 return [dx/len*d,dy/len*d]
}
function impactGlyph(c,m,k){
 const tau=2*Math.PI
 if(m==='余音'){
  for(let i=0;i<4;i++){
   const p=k*1.5-i*.16
   if(p<=0||p>=1)continue
   c.save();c.globalAlpha*=1-p;c.lineWidth=3.5-2*p
   c.beginPath();c.ellipse(0,0,24+p*139,15+p*80,-.22,0,tau);c.stroke();c.restore()
  }
  c.beginPath()
  for(let x=-114;x<=114;x+=2)c.lineTo(x,Math.sin(x*.28-k*35)*22*Math.exp(-Math.abs(x)/59))
  c.stroke();return
 }
 c.fillStyle=c.strokeStyle
 for(let i=0;i<({烛火:20,墨迹:26,蝶翼:10})[m];i++){
  const a=i*2.4,r=24+Math.sin(i*61)**2*83
  c.save()
  if(m==='烛火'){
   c.translate(Math.cos(a)*r*(.5+k*.34),28-k*(72+r)+Math.sin(a)*17)
   c.rotate(.23*Math.cos(a+k*8));c.scale(.7+Math.sin(i)**2,.75)
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-14,-8,2,-16,-2,-34);c.bezierCurveTo(4,-20,12,-7,0,0);c.fill()
  }else if(m==='墨迹'){
   c.rotate(a);c.translate(14+r*(1-(1-k)**4),0)
   c.beginPath();c.ellipse(0,0,4+i%7*2,2+i%5,.2,0,tau);c.fill()
   c.beginPath();c.moveTo(-r*.65,0);c.lineTo(0,0);c.lineWidth=1+i%4;c.stroke()
  }else{
   c.translate(Math.cos(a)*(28+r*k),Math.sin(a)*(29+75*k)-52*k)
   c.rotate(a*.32);c.scale(.3+.7*Math.abs(Math.sin(i+13*k)),1)
   for(const sign of [-1,1]){
    c.beginPath();c.moveTo(0,1);c.bezierCurveTo(14*sign,-20,19*sign,-6,7*sign,1)
    c.bezierCurveTo(15*sign,9,6*sign,14,0,1);c.fill()
   }
  }
  c.restore()
 }
}
function paintImpact(c,p,m,t){
 if(!p||t<0||t>820||!['雷霆','余音','烛火','墨迹','蝶翼'].includes(m))return
 const k=t/820,angle=Math.PI*2
 c.save();c.translate(p.x,p.y);c.globalAlpha=(1-k)**1.5
 c.strokeStyle=({雷霆:'#f9ec9c',余音:'#93edff',烛火:'#ff9d51',墨迹:'#d6a6f1',蝶翼:'#ecadc0'})[m]
 c.shadowColor=c.strokeStyle;c.shadowBlur=7
 if(m!=='雷霆'){impactGlyph(c,m,k);c.restore();return}
 if(t<350){
  c.beginPath();c.moveTo(25,-280)
  for(let i=13;i>=0;i--)c.lineTo(i*2+Math.sin(i*25.5+Math.floor(t/80))*i*2,-i*20)
  c.lineWidth=4;c.stroke()
 }
 for(let i=0;i<2;i++){
  const r=40+Math.max(0,k-i*.1)**.55*105
  c.beginPath();c.ellipse(0,0,r,r*.62,0,0,angle);c.lineWidth=3-i*.5;c.stroke()
 }
 for(let i=0;i<22;i++){
  const a=i*2.4,r=26+(1-(1-k)**3)*(40+i%7*11)
  c.beginPath();c.moveTo(Math.cos(a)*r,Math.sin(a)*r*.76);c.lineTo(Math.cos(a)*(r+14),Math.sin(a)*(r+14)*.76);c.stroke()
 }
 c.restore()
}

const floatKey=new URLSearchParams(location.search).get('wmLeft')
function panelRail(node,side,send){
 let bar=document.createElement('div');bar.className='panelRail'
 bar.innerHTML='<strong title="按住拖动，放开定位">⠿ 拖动</strong><div class="railZoom" role="group" aria-label="面板缩放"><button aria-label="缩小面板">−</button><button title="重置缩放">100%</button><button aria-label="放大面板">+</button></div><button class="railHome">归位</button>'
 node.before(bar)
 let [handle,zoomGroup,home]=bar.children
 let [less,percent,more]=zoomGroup.children
 let store='wm/panel/zoom/'+side,zoom=100
 try{zoom=Number(localStorage.getItem(store))||100}catch{}
 function scale(n){zoom=Math.max(75,Math.min(125,n));node.style.zoom=zoom+'%';percent.textContent=zoom+'%';try{localStorage.setItem(store,zoom)}catch{}}
 function adjust(n){scale(n);send({zoom})}
 bar.syncZoom=scale;scale(zoom);less.onclick=()=>adjust(zoom-5);more.onclick=()=>adjust(zoom+5);percent.onclick=()=>adjust(100)
 home.onclick=()=>{scale(100);send({home:true,zoom})}
 let anchor
 handle.onpointerdown=e=>{
 if(e.button)return
 anchor=[e.screenX,e.screenY]
 if(e.isTrusted)handle.setPointerCapture(e.pointerId)
 }
 function delta(e){return {dx:Math.round(e.screenX-anchor[0]),dy:Math.round(e.screenY-anchor[1])}}
 handle.onpointermove=e=>{
 if(!anchor)return
 let {dx,dy}=delta(e);handle.textContent=(dx>=0?'+':'')+dx+' , '+dy
 }
 handle.onpointerup=e=>{
 if(!anchor)return
 let d=delta(e);anchor=null;handle.textContent='⠿ 拖动'
 if(Math.abs(d.dx)+Math.abs(d.dy)>4)send(d)
 }
 handle.onpointercancel=handle.onlostpointercapture=()=>{anchor=null;handle.textContent='⠿ 拖动'}
 bar.append(roomAppearanceControls(),roomResizeHandle(side,resize=>send({resize})))
 return bar
}
// Keep the action iframe as the single authoritative controller. Float only public controls.
function bindPerformanceKeys(root){
 document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.repeat||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!/^([1-8])$/.test(e.key))return
  if(root.hidden||!root.matches('.director.layer-live:not(.parked)')||document.querySelector('dialog[open]')||e.target.isContentEditable||e.target.closest('input,select,textarea,[role=textbox]'))return
  const pad=root.querySelector('.padExpanded')
  if(!pad?.querySelector('button[aria-pressed=true]'))return
  const b=pad.querySelector('[data-pad="'+e.key+'"]')
  if(!b||b.disabled||!b.getClientRects().length)return
  e.preventDefault();b.click()
 })
}
function detachedLeft(){
 document.body.replaceChildren();document.body.className='panelBody'
 let root=document.createElement('article');root.id='squad';root.className='dockLeft split wj-popover';document.body.append(root)
 let ch=new BroadcastChannel('wm-float-'+floatKey),post=data=>ch.postMessage(data)
 bindPerformanceKeys(root)
 panelRail(root,'left',d=>post({move:d}))
 let down=false,pending=null,origin={x:20,y:56}
 bindSkillDrag(root,origin,skill=>post({skill}))
 function show(data){
 if(down){pending=data;return}
 let scroll=[...root.querySelectorAll('.camp,.tickets')].map(el=>[el.scrollTop,el.scrollLeft])
 let fragment=document.createRange().createContextualFragment(data.html)
 for(let cls of ['layer-config','layer-log','layer-live','simple','director','passenger','hasInbox'])root.classList.toggle(cls,data.flags?.includes(cls));root.dataset.skin=data.skin||0;root.replaceChildren(fragment)
 root.querySelectorAll('.camp,.tickets').forEach((el,i)=>{if(scroll[i]){el.scrollTop=scroll[i][0];el.scrollLeft=scroll[i][1]}})
 root.querySelectorAll('[data-command]').forEach(el=>{
 el.onclick=e=>{e.preventDefault();post({command:el.dataset.command})}
 })
 root.querySelectorAll('.unit').forEach(el=>el.onmouseenter=()=>post({hover:el.dataset.id}))
 let zone=root.querySelector('.columns')
 if(zone)bindDrag(zone,'.head','.unit',(a,b)=>post({drag:[a.dataset.id,b.dataset.id]}))
 }
 root.addEventListener('pointerdown',()=>down=true,true)
 for(let name of ['pointerup','pointercancel','blur'])window.addEventListener(name,()=>setTimeout(()=>{down=false;if(pending){let p=pending;pending=null;show(p)}},75))
 ch.onmessage=({data})=>{if(data.html){Object.assign(origin,data.where);show(data)}}
 root.addEventListener('hoverdrop',e=>post({aim:e.detail}));post({ready:true})
}
function floatingController(obr,root,mainSize,resizeLeft,scaleFrame){
 document.body.classList.add('panelBody')
 let float=false,bc=null,frame=0,commands=new Map(),ids=new WeakMap(),serial=0
 let where={x:20,y:56},key='cn.westmarch.left.'+crypto.randomUUID()
 let rail=panelRail(root,'left',d=>move(d))
 let pin=document.createElement('button');pin.className='returnPin';pin.textContent='↤ 调度台归位';pin.hidden=true;root.before(pin)
 let sheet=root.querySelector('#sheet')
 function mirror(){
 frame=0;if(!float||!bc)return
 let snap=document.createElement('div');commands.clear()
 for(let source of root.children){
 if(!source.matches('.bar:not(#match),.dispatch,.columns,.roleDesk,.toolsBar,.routeCard,.tacticStrip'))continue
 let clone=source.cloneNode(true),els=clone.querySelectorAll('button,input')
 source.querySelectorAll('button,input').forEach((real,j)=>{
 let n=els[j]
 if(!ids.has(real))ids.set(real,++serial)
 let code=ids.get(real);commands.set(code,real);n.dataset.command=code
 if(real.type==='checkbox')n.toggleAttribute('checked',real.checked)
 })
 snap.append(clone)
 }
 bc.postMessage({html:snap.innerHTML,where,flags:[...root.classList],skin:root.dataset.skin})
 }
 function update(){if(float&&!frame)frame=requestAnimationFrame(mirror)}
 new MutationObserver(update).observe(root,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['hidden','disabled','class']})
 root.addEventListener('change',update)
 async function fit(){
 const watch=root.classList.contains('watchClash')&&!float&&!sheet.open
 let compact=(float||watch)&&!sheet.open
 pin.textContent=watch?'交锋中 · 展开':'↤ 调度台归位'
 pin.hidden=!compact;root.classList.toggle('parked',compact);rail.hidden=float||root.hidden
 if(!root.hidden){
 let size=mainSize()
 await Promise.all([obr.action.setWidth(compact?146:size.width),obr.action.setHeight(compact?44:size.height)]).catch(()=>{})
 }
 }
 new MutationObserver(fit).observe(sheet,{attributes:true,attributeFilter:['open']})
 async function restore(){
 let had=!!bc;bc?.close();bc=null;float=false
 await fit();if(had)await obr.popover.close(key).catch(()=>{})
 }
 pin.onclick=()=>root.classList.contains('watchClash')&&!float?root.dispatchEvent(new Event('leaveWatch')):restore
 async function fitFloating(){
 if(!float)return fit()
 const s=mainSize()
 if(where.x+s.width>s.w-12)return move({dx:0,dy:0})
 const current=bc
 try{await Promise.all([obr.popover.setWidth(key,s.width),obr.popover.setHeight(key,Math.min(s.height,s.h-where.y-12))])}
 catch{if(float&&current===bc)return move({dx:0,dy:0})}
 }
 async function move(d){
 if(Number.isFinite(d.zoom)){
  rail.syncZoom(d.zoom);scaleFrame(d.zoom);if(!d.home)return fitFloating()
 }
 if(Number.isFinite(d.resize)){
  if(resizeLeft(d.resize))return fitFloating()
  return
 }
 if(d.home)return restore()
 let size=mainSize()
 if(!size.w||!root.classList.contains('split')){rail.querySelector('strong').textContent='先开双侧';return}
 where.x=Math.min(size.w-size.width-12,Math.max(12,(float?where.x:20)+d.dx))
 where.y=Math.min(size.h-245,Math.max(12,(float?where.y:56)+d.dy))
 if(bc){bc.close();await obr.popover.close(key).catch(()=>{})}
 let token=crypto.randomUUID(),local=new BroadcastChannel('wm-float-'+token),ready=false
 bc=local
 local.onmessage=({data})=>{
 if(bc!==local)return
 if(data.ready){ready=true;float=true;fit();update()}
 if(data.move)move(data.move)
 if(data.command){commands.get(+data.command)?.click();update()}
 let row=id=>[...root.querySelectorAll('.unit')].find(n=>n.dataset.id===id)
 if(data.hover)row(data.hover)?.onmouseenter?.()
 if(data.aim)root.dispatchEvent(new CustomEvent('hoverdrop',{detail:data.aim}))
 if(data.skill)root.dispatchEvent(new CustomEvent('skilldrop',{detail:data.skill}))
 if(data.drag)root.dispatchEvent(new CustomEvent('floatdrop',{detail:data.drag}))
 }
 try{
 await obr.popover.open({id:key,url:'/index.html?wmLeft='+token,width:size.width,height:Math.min(size.height,size.h-where.y-12),anchorReference:'POSITION',anchorPosition:{left:where.x,top:where.y},transformOrigin:{horizontal:'LEFT',vertical:'TOP'},disableClickAway:true})
 setTimeout(()=>{if(bc===local&&!ready)restore()},3500)
 }catch{restore()}
 }
 window.addEventListener('pagehide',restore)
 return {restore,fit,floating:()=>float}
}

// Public token HUD. The entered text is authoritative. No HP is inferred from rolls.
function readDurability(input){
 const text=String(input??'').trim()
 if(!text)return null
 const pieces=text.split(/[|｜]/)
 const cells=[]
 for(const piece of pieces){
  const m=/^\s*(\d{1,6})\s*(?:[/／]\s*(\d{1,6}))?\s*$/.exec(piece)
  if(!m)return null
  const n=Number(m[1]),max=m[2]?Number(m[2]):pieces.length>1?3:0
  if(!max||n>max)return null
  cells.push({n,max,explicit:!!m[2]})
 }
 const value=cells.reduce((sum,s)=>sum+s.n,0),total=cells.reduce((sum,s)=>sum+s.max,0)
 return {cells,value,total}
}
function spendDurability(text,amount){
 const hp=readDurability(text)
 if(!hp||!Number.isSafeInteger(amount)||amount<0)return null
 for(let i=hp.cells.length-1;i>=0&&amount;i--){
  const cell=hp.cells[i],loss=Math.min(cell.n,amount)
  cell.n-=loss;amount-=loss
 }
 return hp.cells.map(s=>s.explicit?s.n+'/'+s.max:String(s.n)).join('｜')
}
function editDurability(text,op){
 const hp=readDurability(text)
 if(!hp)return text
 const live=hp.cells.findLast(s=>s.n>0)
 if(op==='full')for(const s of hp.cells)s.n=s.max
 else if(op==='minus'&&live)live.n--
 else if(op==='plus'&&live&&live.n<live.max)live.n++
 else return text
 return hp.cells.map(s=>s.explicit?s.n+'/'+s.max:String(s.n)).join('｜')
}

// Each emblem uses a 16 x 16 drawing. Keep colour and silhouette distinct.
const statusEmblems={
 '燃烧':['#ff9146','M8 0Q15 6 11 9L14 6Q17 14 9 16Q11 13 8 10Q5 13 7 16Q-1 14 3 5L5 9Q5 6 8 0Z'],
 '流血':['#ff5d65','M8 0C7 4 2 7 2 10A6 6 0 0 0 14 10C14 7 9 4 8 0ZM5 8Q4 12 8 13L7 14Q2 13 5 8Z'],
 '虚弱':['#d4a3ff','M1 1L8 5L15 1V5L8 9L1 5ZM1 8L8 12L15 8V12L8 16L1 12Z'],
 '受限':['#d9c1aa','M3 0H10V6H7V2H5V9H7V12H3ZM13 16H6V10H9V14H11V7H9V4H13ZM7 4H9V12H7Z'],
 '中毒':['#a8da66','M4 0H12V2H11V6L15 12L13 15H3L1 12L5 6V2H4ZM7 2V7L5 9H11L9 7V2ZM6 10H8V12H6Z'],
 '眩晕':['#fff080','M8 0L10 5L16 6L11 10L13 16L8 12L3 16L5 10L0 6L6 5Z'],
 '破甲':['#ffaaa2','M1 3L8 0L6 7L9 8L6 14Q1 11 1 3ZM10 1L15 3Q15 12 8 16L12 7L9 6Z'],
 '护盾':['#71ddcd','M1 3L8 0L15 3Q15 12 8 16Q1 12 1 3ZM4 6V9H7V12H9V9H12V6H9V4H7V6Z'],
 '潮湿':['#79c6ff','M1 5Q4 1 8 4T15 3V6Q12 10 8 7T1 8ZM1 11Q4 7 8 10T15 9V12Q12 16 8 13T1 14Z'],
 '隐秘':['#b8adfc','M0 8Q8 -3 16 8Q8 19 0 8ZM4 8A4 4 0 1 0 12 8A4 4 0 1 0 4 8ZM6 8A2 2 0 1 0 10 8A2 2 0 1 0 6 8Z'],
 '防御':['#91d7ff','M1 3L8 0L15 3Q15 12 8 16Q1 12 1 3ZM8 3V13Q12 10 12 5Z'],
 '倒地':['#ff7870','M1 4L5 3L8 6L11 3L15 4L10 9L14 13H10L8 11L6 13H2L6 9ZM1 14H15V16H1Z']
}
const statusWords={'击倒':'倒地','已倒地':'倒地','已击倒':'倒地','防护':'护盾','护甲破坏':'破甲','束缚':'受限','定身':'受限','出血':'流血','灼烧':'燃烧','晕眩':'眩晕'}
const splitConditions=s=>String(s||'').split(/[、,，;；\s／/|｜·]+/u).filter(Boolean)
function conditionMark(text){
 const s=text.replace(/[【】\[\]]/g,'')
 const parts=/^(.+?)(?:[xX×*:]?(\d{1,3})层?)?$/.exec(s)
 const key=parts?.[1]||s
 return {key:Object.hasOwn(statusWords,key)?statusWords[key]:key,stack:parts?.[2]||''}
}
function pawnVitals(u,selected=false){
 const marks=[]
 function add(text,known=false){
  if(!text)return
  const m=conditionMark(text)
  if(known&&!Object.hasOwn(statusEmblems,m.key))return
  const seen=marks.find(v=>v.key===m.key)
  if(!seen)marks.push(m)
  else if(m.stack&&!seen.stack)seen.stack=m.stack
 }
 if(u.down)add('倒地')
 else if(u.kind==='防御')add('防御')
 if(u.bound)add('受限')
 for(const t of splitConditions(u.condition))add(t)
 // Freeform ability descriptions do not become conditions.
 for(const t of splitConditions(u.fx))add(t,true)
 const phase=u.phase?.trim()
 if(phase){
  const short=/^(?:第)?([一二三四五六七八九十0-9IVXⅠⅡⅢⅣⅤ]+)(?:阶段|形态)$/.exec(phase)
  marks.push({key:short?.[1]||[...phase].slice(0,2).join(''),phase:true})
 }
 const raw=String(u.durability??'').trim()
 return {id:u.id,side:u.side,hp:readDurability(raw),raw,marks,down:!!u.down,selected}
}

function vitalLayout(units,w,h){
 // Keep names, token hit areas and the native selection toolbar clear.
 const pawns=units.filter(p=>Number.isFinite(p.x+p.y)&&p.x>=0&&p.x<=w&&p.y>=0&&p.y<=h)
 const placed=[],blocks=pawns.map(p=>({x:p.x,y:p.y+(p.gap||0)/2,rx:p.rx+2,ry:p.ry+(p.gap||0)/2}))
 const overlap=(a,b)=>Math.abs(a.x-b.x)<a.rx+b.rx+3&&Math.abs(a.y-b.y)<a.ry+b.ry+2
 for(const p of pawns)if(p.toolbar)blocks.push({x:p.x,y:p.y+p.ry+50,rx:115,ry:26})
 for(const p of pawns.slice().sort((a,b)=>Number(b.selected)-Number(a.selected))){
  const k=Math.max(.8,Math.min(1.14,(p.rx+66)/98))
  const width=(!p.raw?58:Math.min(148,Math.max(104,(p.hp?.cells.length||0)*12)))*k
  const height=(p.marks.length?42:18)*k
  const rx=Math.ceil(Math.max(width,Math.min(p.marks.length,4)*25*k)/2),ry=Math.ceil(height/2)
  const edge=p.ry+Math.max(6,p.gap||0)+4,base=p.y+(p.toolbar?Math.max(edge,p.ry+81):edge)+ry
  const dx=p.rx+rx+8,step=height+4
  const coords=[[0,base],[0,base+step],[-dx,base],[dx,base],[0,base+2*step],
   [-dx,p.y+ry],[dx,p.y+ry],[0,p.y-p.ry-ry-12],[-dx,base+step],[dx,base+step],[0,p.y-p.ry-ry-42]]
  let best,score=Infinity
  for(const [offset,y] of coords){
   const box={x:Math.round(Math.max(rx+2,Math.min(w-rx-2,p.x+offset))),y:Math.round(Math.max(ry+2,Math.min(h-ry-2,y))),rx,ry}
   const cost=blocks.filter(b=>overlap(box,b)).length*800+placed.filter(b=>overlap(box,b)).length*700+
    Math.hypot(box.x-p.x,box.y-base)+Math.abs(y-box.y)+Number(box.y<p.y)*55
   if(cost<score){score=cost;best=box}
   if(cost<1)break
  }
  placed.push({...best,p,k,width,shifted:Math.abs(best.x-p.x)>9||Math.abs(best.y-base)>5})
 }
 return placed
}
const emblemPaths=new Map()
function paintMark(c,m,x,y,size){
 const [ink,path]=!m.phase&&Object.hasOwn(statusEmblems,m.key)?statusEmblems[m.key]:[m.phase?'#efbf71':'#f0dfc5']
 c.save();c.translate(x,y);c.scale(size/22,size/22)
 c.beginPath();c.moveTo(-7,-10);c.lineTo(7,-10);c.lineTo(10,-7);c.lineTo(10,7)
 c.lineTo(7,10);c.lineTo(-7,10);c.lineTo(-10,7);c.lineTo(-10,-7);c.closePath()
 c.fillStyle='#161114';c.fill();c.strokeStyle='#0e0907';c.lineWidth=3;c.stroke()
 c.strokeStyle=ink;c.lineWidth=1;c.stroke();c.fillStyle=ink
 if(path){
  if(!emblemPaths.has(path))emblemPaths.set(path,new Path2D(path))
  c.translate(-7,-7);c.scale(.875,.875);c.fill(emblemPaths.get(path),'evenodd')
 }else{
  c.textAlign='center';c.textBaseline='middle';c.font='bold 13px system-ui'
  c.fillText(m.phase||m.extra?m.key:([...m.key][0]||'·'),0,0,17)
 }
 c.restore()
 if(m.stack){
  c.save();c.font='900 '+Math.round(size*.55)+'px system-ui';c.textAlign='center';c.textBaseline='middle'
  c.strokeStyle='#100b0b';c.lineWidth=3;c.fillStyle='#fff4d8'
  c.strokeText(m.stack,x+size*.36,y+size*.31,size*.86);c.fillText(m.stack,x+size*.36,y+size*.31,size*.86);c.restore()
 }
}
// Keep the animation local. Never infer HP or a knockdown from a dice result.
function vitalFeedback(){
 let previous=new Map()
 return (c,units,w,h)=>{
  const now=performance.now(),next=new Map()
  let moving=false
  for(const p of units){
   const old=previous.get(p.id),hp=p.hp
   let pulse=old?.pulse
   if(old?.hp&&hp&&old.hp.total===hp.total&&old.hp.value!==hp.value){
    pulse={at:now,delta:hp.value-old.hp.value,down:p.down&&!old.down}
   }else if(old&&p.down&&!old.down)pulse={at:now,delta:0,down:true}
   if(pulse&&now-pulse.at<1050){
    moving=true
    const t=(now-pulse.at)/1050
    const x=Math.max(56,Math.min(w-56,p.x)),y=Math.max(25,Math.min(h-25,p.y-p.ry-34-38*(1-(1-t)**3)))
    const value=pulse.delta>0?'+'+pulse.delta:pulse.delta||''
    const text=value+(pulse.down?' 击倒':'')
    c.save();c.translate(x,y);c.globalAlpha=Math.min(1,(1-t)*4)
    c.textAlign='center';c.textBaseline='middle';c.font='bold 25px Georgia,SimSun,serif'
    c.lineWidth=6;c.lineJoin='round';c.strokeStyle='#180f0d';c.strokeText(text,0,0,106)
    c.fillStyle=pulse.down?'#ffc564':pulse.delta>0?'#86f3ce':'#ff8867';c.fillText(text,0,0,106)
    c.restore()
   }else pulse=null
   next.set(p.id,{hp,down:p.down,pulse})
  }
  previous=next
  return moving
 }
}
function drawVitals(c,units,w,h){
 const placed=vitalLayout(units,w,h)
 c.save()
 for(const b of placed){
  const {p,k,shifted}=b,x=b.x,y=b.y-b.ry+9*k
  const rim=p.selected?'#fff0b6':p.side?'#e3906d':'#dbb773'
  if(shifted&&!p.toolbar){
   const a=Math.atan2(y-p.y,x-p.x)
   c.beginPath();c.moveTo(p.x+Math.cos(a)*p.rx,p.y+Math.sin(a)*p.ry);c.lineTo(x,y)
   c.strokeStyle='#100b0a';c.lineWidth=3;c.stroke();c.strokeStyle=rim;c.lineWidth=1;c.stroke()
  }
 }
 for(const b of placed){
  const {p,k,width}=b,hp=p.hp,x=b.x,y=b.y-b.ry+9*k
  const rim=p.selected?'#fff0b6':p.side?'#e9936e':'#dbb773'
  c.save();c.translate(x,y);c.scale(k,k)
  const half=width/k/2
  c.beginPath();c.moveTo(-half,0);c.lineTo(-half+6,-8);c.lineTo(half-6,-8);c.lineTo(half,0)
  c.lineTo(half-6,8);c.lineTo(-half+6,8);c.closePath()
  c.strokeStyle='#100908';c.lineWidth=3.5;c.stroke();c.fillStyle='#1d1113';c.fill()
  c.strokeStyle=p.raw?rim:'#aa967b';c.lineWidth=1;c.stroke()
  let textX=0,textMax=half*2-16
  if(hp){
   const grad=c.createLinearGradient(0,-6,0,6)
   grad.addColorStop(0,p.down?'#b7a598':'#ff9476');grad.addColorStop(.26,p.down?'#807578':'#db4f43')
   grad.addColorStop(1,p.down?'#454048':'#8f1c2b')
   // Reserve a black end cap so the count never masks a segment break.
   const labelWidth=Math.min(half*.95,Math.max(29,String(hp.total).length*12+15))
   textX=half-6-labelWidth/2;textMax=labelWidth-3
   const span=half*2-13-labelWidth,minimum=Math.min(5,span/hp.cells.length)
   let left=-half+6
   for(const s of hp.cells){
    const full=minimum+(span-minimum*hp.cells.length)*s.max/hp.total,bar=full-Math.min(2,full*.32)
    c.fillStyle='#402328';c.fillRect(left+.8,-5.5,bar,11)
    if(s.n){
     c.fillStyle=grad;c.fillRect(left+.8,-5.5,bar*s.n/s.max,11)
    }else{
     c.save();c.beginPath();c.rect(left+.8,-5.5,bar,11);c.clip()
     c.strokeStyle='#805152';c.lineWidth=1.2;c.beginPath()
     for(let i=0;i<bar+8;i+=6){c.moveTo(left+i,-6);c.lineTo(left+i-7,6)}
     c.stroke();c.restore()
    }
    left+=full
   }
  }
  c.textBaseline='middle';c.textAlign='center';c.font='bold 12px system-ui'
  const label=hp?hp.value+'/'+hp.total:p.raw.length>8?p.raw.slice(0,7)+'…':p.raw||'—'
  c.fillStyle=p.raw?'#fff3d6':'#b4a18b';c.fillText(label,textX,0,textMax)
  const icons=p.marks.length>4?[...p.marks.slice(0,3),{key:'+'+(p.marks.length-3),extra:true}]:p.marks
  icons.forEach((m,i)=>paintMark(c,m,(i-(icons.length-1)/2)*24,22,22))
  c.restore()
 }
 c.restore()
 return placed
}

// Public adjudication. No inferred damage, HP or automatic phase triggers.
function unitCondition(u){
 return [u.phase&&'阶段 '+u.phase,u.condition,u.down?'已击倒':''].filter(Boolean).join(' · ')
}
function outcomeText(hit){
 if(hit?.estimate)return '预计受伤 '+hit.damage
 return hit?[hit.damage!==''?'受伤 '+hit.damage:'',hit.down?'击倒':'未击倒'].filter(Boolean).join(' · '):''
}
function outcomeDesk(box,send){
 let lastPick=''
 const panel=document.createElement('details')
 panel.open=true
 panel.className='ruling'
 panel.innerHTML=`<summary>战况　/　主持人裁定</summary>
 <div class="boothRow"><select aria-label="指定棋子" class="subject"></select><button data-op="takeUnit">取选中</button></div>
 <div class="boothRow"><input class="phase" maxlength="22" placeholder="阶段" aria-label="当前阶段"><input class="condition" maxlength="56" placeholder="状态，如燃烧×2、虚弱" aria-label="当前状态"><button type="button" class="toggleMarks" aria-expanded="false">状态图标</button></div>
 <div class="markChoices" hidden></div>
 <div class="boothRow" hidden><select class="phaseList" aria-label="本机阶段档案"></select><button data-op="profile">应用阶段</button></div>
 <div class="boothRow editVitals"><select aria-label="血条预设" class="barPresets"><option value="">血条预设</option><option value="3｜3">凡人　3｜3</option><option value="3｜3｜3">九阶　3｜3｜3</option><option value="full">当前各段补满</option><option value="clear">清空耐久</option></select>
  <button type="button" class="hpMinus" aria-label="减少耐久" title="从右边仍有耐久的一段减 1">−</button>
  <input class="durability" maxlength="36" placeholder="耐久 6/9 或 3｜2｜0" title="填当前值/上限或用竖线分段。自定义段长可写 4/4｜1/2。" aria-label="公开耐久">
  <button type="button" class="hpPlus" aria-label="增加耐久" title="只补当前未耗尽的一段。跨段请手填。">＋</button></div>
 <div class="boothRow"><label><input type="checkbox" class="down"> 当前倒地</label><button data-op="status">更新棋子</button></div>
 <div class="boothRow"><select class="pendingHits" aria-label="待裁定伤害"></select><button data-op="defer">暂缓</button></div>
 <div class="boothRow"><select class="pairLog" aria-label="交锋记录"></select><button data-op="replay">地图回放</button></div>
 <div class="scoreStrip"></div><div class="rollRead"></div>
 <small class="estimate"></small>
 <div class="boothRow"><button data-op="lessDamage" aria-label="减少伤害">−</button><input class="damage" inputmode="decimal" maxlength="12" placeholder="所受伤害" aria-label="本次所受伤害"><button data-op="moreDamage" aria-label="增加伤害">＋</button><label><input type="checkbox" class="knock"> 此次击倒</label></div>
 <div class="boothRow hitActions"><button data-op="applyHit" class="goCue">扣耐久并记录</button><button data-op="damage" aria-label="记入战报">仅记入战报</button></div>
 <div class="rulingDraft" hidden><small>本机有未提交的修改</small> <button type="button">还原表单</button></div>
 <small class="rulingTip"></small>`
 box.querySelector('.onAir').after(panel)
 for(const el of panel.querySelectorAll('select,input:not([type=checkbox])'))el.classList.add('wj-well-field')
 for(const el of panel.querySelectorAll('.subject,.pendingHits,.pairLog,.down'))el.closest('.boothRow').classList.add('wj-form-grid-2')
 const q=s=>panel.querySelector(s),who=q('.subject'),pair=q('.pairLog')
 let model,unitKey='',hitKey='',owner='',latest='',mapId='',statusBaseline='',hitBaseline=''
 const draft=q('.rulingDraft')
 let selectedUnit='',selectedPair='',selectedPending=''
 const editingNow=()=>!!unitKey&&(statusInput()!==statusBaseline||hitInput()!==hitBaseline)
 function markDraft(){draft.hidden=!editingNow()}
 function preventLoss(){
  if(!editingNow())return false
  who.value=selectedUnit;pair.value=selectedPair;pending.value=selectedPending
  markDraft()
  q('.rulingTip').textContent='保留未提交的修改。请先提交或还原表单，再切换。'
  draft.scrollIntoView({block:'nearest'})
  return true
 }
 draft.querySelector('button').onclick=()=>{
  const saved=selectedPair
  unitKey=hitKey=''
  refresh(saved)
 }
 panel.addEventListener('input',markDraft)
 const pending=q('.pendingHits'),profiles=q('.phaseList')
 const hp=q('.durability'),preset=q('.barPresets'),conditions=q('.condition')
 const choices=q('.markChoices'),toggle=q('.toggleMarks')
 function showChoices(show){
  toggle.setAttribute('aria-expanded',String(show));choices.hidden=!show
 }
 function previewVitals(){
  q('.damage').oninput?.()
  const disabled=hp.disabled||!!model?.busy,names=splitConditions(conditions.value).map(s=>conditionMark(s).key)
  preset.disabled=toggle.disabled=disabled
  preset.querySelector('[value=full]').disabled=!readDurability(hp.value)
  q('.hpMinus').disabled=disabled||editDurability(hp.value,'minus')===hp.value
  q('.hpPlus').disabled=disabled||editDurability(hp.value,'plus')===hp.value
  for(const b of choices.children){
   b.disabled=disabled;b.setAttribute('aria-pressed',String(names.includes(b.textContent)))
  }
 }
 toggle.onclick=()=>showChoices(choices.hidden)
 for(const name of Object.keys(statusEmblems).filter(k=>!['倒地','防御'].includes(k))){
  const b=document.createElement('button'),icon=document.createElement('canvas')
  b.type='button';icon.width=icon.height=44;icon.setAttribute('aria-hidden','true')
  paintMark(icon.getContext('2d'),{key:name},22,22,40)
  b.append(icon,name);choices.append(b)
  b.onclick=()=>{
   const old=conditions.value.trim()
   const value=b.getAttribute('aria-pressed')==='true'?splitConditions(old).filter(s=>conditionMark(s).key!==name).join('、'):[old,name].filter(Boolean).join('、')
   if(value.length>conditions.maxLength){q('.rulingTip').textContent='状态栏已满，请先精简。';return}
   conditions.value=value;previewVitals()
  }
 }
 hp.oninput=conditions.oninput=previewVitals
 q('.hpMinus').onclick=()=>{hp.value=editDurability(hp.value,'minus');previewVitals()}
 q('.hpPlus').onclick=()=>{hp.value=editDurability(hp.value,'plus');previewVitals()}
 preset.onchange=()=>{
  const op=preset.value
  if(op)hp.value=op==='clear'?'':op==='full'?editDurability(hp.value,'full'):op
  preset.value='';previewVitals()
 }
 const statusInput=()=>JSON.stringify([q('.phase').value,q('.condition').value,q('.down').checked,q('.durability').value])
 const hitInput=()=>JSON.stringify([q('.damage').value,q('.knock').checked])
 function list(select,rows){
 const old=select.value,signature=JSON.stringify(rows)
 if(select._signature===signature)return
 select.replaceChildren(...rows.map(([id,text])=>new Option(text,id)))
 if(rows.some(([id])=>id===old))select.value=old
 select._signature=signature
 }
 function waiting(){return model.logs.filter(l=>l.pending>=0&&model.units.some(u=>u.id===l.ids[l.pending]))}
 function jump(log){
  if(!log)return
  who.value=log.ids[log.pending]
  refresh(log.key)
 }
 pending.onchange=()=>!preventLoss()&&jump(waiting().find(l=>l.key===pending.value))
 function refresh(prefer){
 const u=model.units.find(x=>x.id===who.value)
 const key=JSON.stringify([u?.id,u?.phase,u?.condition,u?.down,u?.durability,u?.gone])
 for(const field of ['phase','condition','down','durability'])q('.'+field).disabled=!u||!!u.gone
 list(profiles,u?.profiles||[])
 profiles.parentElement.hidden=!profiles.length
 if(unitKey!==key){
 showChoices(false)
 unitKey=key;q('.phase').value=u?.phase||'';q('.condition').value=u?.condition||'';q('.down').checked=!!u?.down
 q('.durability').value=u?.durability||'';statusBaseline=statusInput()
 }
 previewVitals()
 const rows=model.logs.filter(x=>x.ids.includes(who.value)).reverse()
 list(pair,rows.map(x=>[x.key,x.label]))
 if(prefer&&rows.some(l=>l.key===prefer))pair.value=prefer
 const l=rows.find(x=>x.key===pair.value),idx=l?.ids.indexOf(who.value),hit=l?.hits?.[idx],estimate=l?.estimate?.[idx]
 const queue=waiting()
 list(pending,[['','待裁定 '+queue.length+' 项'],...queue.map(x=>[x.key,x.label+' · '+x.names[x.pending]+' 预伤 '+x.estimate[x.pending].damage])])
 pending.value=l&&l.pending===idx?l.key:''
 selectedUnit=who.value;selectedPair=pair.value;selectedPending=pending.value
 pending.disabled=!queue.length||model.busy
 q('[data-op=defer]').disabled=!pending.value||model.busy
 const sig=JSON.stringify([l?.key,who.value,hit,estimate])
 if(hitKey!==sig){
 hitKey=sig;q('.damage').value=hit?.damage??estimate?.damage??'';q('.knock').checked=!!hit?.down
  hitBaseline=hitInput()
 }
 let strip=q('.scoreStrip');strip.replaceChildren()
 if(l?.tot)for(let i of [0,1]){
 let cell=document.createElement('div'),name=document.createElement('span'),n=document.createElement('b'),tag=document.createElement('small')
 name.textContent=l.names[i];n.textContent=l.tot[i];tag.textContent=l.win<0?'平局':l.win===i?'胜出':'失败'
 if(l.direct===i){n.textContent='—';tag.textContent='单向受击'}
 cell.classList.toggle('winner',l.win===i);cell.append(name,n,tag);strip.append(cell)
 }
 strip.hidden=!!l?.entry
 q('.rollRead').replaceChildren(l?.entry?clashReportRow(l.entry):l?.summary||'暂无该棋子的正式交锋')
 q('.estimate').textContent=l?l.names[idx]+' · '+(hit?'已记录 '+outcomeText(hit):estimate?'演示预伤 '+estimate.damage+' · 请核算后裁定':'未预计受伤 · 可手动指定'):''
 q('.rulingTip').textContent=model.block||(u?.gone?'已离场。仅补记战报，不改变地图。':'扣耐久从右侧开始。仅记录不扣血，击倒需手动勾选。')
 for(const op of ['damage','lessDamage','moreDamage','status','profile','replay'])q('[data-op='+op+']').disabled=model.busy||!u||(op==='replay'?model.playing||!l||l.old:!!model.block||!['status','profile'].includes(op)&&!l)
 const commit=q('[data-op=applyHit]')
 commit.hidden=!!u?.gone||!!hit
 function cost(){
  markDraft()
  const value=q('.damage').value.trim()
  const next=value?spendDurability(u?.durability,Number(value)):null
  const stale=hp.value!==(u?.durability||'')
  commit.disabled=!!model.block||model.busy||!l||!!hit||next==null||stale
  commit.textContent=stale?'请先更新棋子':!readDurability(u?.durability)?'未设耐久':next==null?'请输入整数伤害':'扣耐久并记录 · '+readDurability(u.durability).value+' → '+readDurability(next).value
 }
 q('.damage').oninput=cost;cost()
 if(u?.gone)for(const op of ['status','profile','replay'])q('[data-op='+op+']').disabled=true
 }
 who.onchange=pair.onchange=()=>{if(!preventLoss())refresh()}
 return {
 update(view,prefix){
 model=view
 const context=prefix+'|'+(view.resetId||'')
 if(owner!==context){owner=context;unitKey=hitKey=mapId=latest='';who._signature=pair._signature=null}
 const editing=editingNow()
 list(who,view.units.map(u=>[u.id,u.label]))
 let recent=view.logs.at(-1),prefer=''
 if(recent&&recent.key!==latest&&!editing){
  latest=recent.key
  const pendingHit=recent.pending>=0?recent:waiting().at(-1)
  if(pendingHit){who.value=pendingHit.ids[pendingHit.pending];prefer=pendingHit.key}
  else if(!recent.ids.includes(who.value))who.value=recent.ids[1]
 }
 // A deliberate map selection follows into the form. Hover never redirects a ruling.
 if(mapId!==view.mapPick){
  mapId=view.mapPick
  if(!prefer&&!editing&&!view.busy&&!view.playing&&view.units.some(u=>u.id===mapId))who.value=mapId
 }
 if(!unitKey&&view.pick&&!recent)who.value=view.units.some(u=>u.id===view.pick)?view.pick:who.value
 const pick=view.historyPick
 if(pick&&pick.nonce!==lastPick){
  lastPick=pick.nonce
  const row=view.logs.find(l=>l.key===pick.key)
  if(editing&&preventLoss())return
  if(row){
   const idx=row.pending>=0?row.pending:row.direct??(row.win===0?1:0)
   const id=[row.ids[idx],...row.ids].find(id=>view.units.some(u=>u.id===id))
   if(!id){q('.rulingTip').textContent='双方均已离场，无法定位到当前单位';return}
   who.value=id;prefer=row.key;panel.open=true
   requestAnimationFrame(()=>q('.rollRead').scrollIntoView({block:'nearest'}))
  }
 }
 refresh(prefer)
 if(editing&&mapId&&mapId!==who.value)q('.rulingTip').textContent='保留当前棋子未提交的编辑。提交或还原后点「取选中」。'
 },
 act(op){
 if(op==='lessDamage'||op==='moreDamage'){
  const value=Number(q('.damage').value||0)
  if(Number.isFinite(value))q('.damage').value=String(Math.max(0,value+(op==='moreDamage'?1:-1)))
  q('.damage').oninput?.()
  return
 }
 if(['defer','takeUnit','profile'].includes(op)&&preventLoss())return
 if(op==='defer'){
  const rows=waiting(),i=rows.findIndex(l=>l.key===pair.value)
  if(rows.length>1)jump(rows[(i+1)%rows.length])
  else q('.rulingTip').textContent='已保留在待裁定列表，可在下轮继续。'
  return
 }
 if(op==='takeUnit'){
 if([...who.options].some(o=>o.value===model.pick)){who.value=model.pick;refresh()}
 else q('.rulingTip').textContent='请先在地图上选中已编队棋子'
 return
 }
 send(op==='applyHit'?'damage':op,{deduct:op==='applyHit',subject:who.value,record:pair.value,profile:profiles.value,durability:q('.durability').value.trim(),phase:q('.phase').value.trim(),condition:q('.condition').value.trim(),down:q('.down').checked,damage:q('.damage').value.trim(),knock:q('.knock').checked})
 }
 }
}

// Visual navigation. All actions delegate to the existing room controller.
function stationIcon(key){
 const paths={
 team:'M3 20v-2q0-5 6-5t6 5v2M9 3a4 4 0 1 0 .01 0M16 4q6 3 0 7m1 3q5 1 4 6',
 clash:'M4 4l16 16M4 20L20 4M14 4h6v6M4 14v6h6',
 dice:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M12 6v1M7 13v1m10-1v1',
 stage:'M2 4h20v16H2zM3 5q2 6 5 7l-4 7M21 5q-2 6-5 7l4 7M9 15l3-6 3 6z',
 music:'M9 16V5l11-2v11M9 16a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M20 14a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0',
 book:'M6 21h14V3H6q-3 0-3 3v13q0-2 3-2h14M8 7h7M8 11h5',
 state:'M12 2l9 4v6q-1 6-9 10-8-4-9-10V6zM7 12h3l2-4 2 8 1-4h2',
 tools:'M4 5h6v6H4zM15 5h5v6h-5zM4 15h6v5H4zM15 15h5v5h-5z',
 cue:'M3 4h18v16H3zM9 8l7 4-7 4z',
 eye:'M2 12Q12-3 22 12 12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
 }
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true')
 const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',paths[key]);svg.append(path)
 return svg
}

function segmentLabel(button,index,label){
 const number=document.createElement('span'),name=document.createElement('span')
 number.className='idx'
 number.textContent=index
 number.setAttribute('aria-hidden','true')
 name.textContent=label
 button.classList.add('wj-seg-btn')
 button.replaceChildren(number,name)
}

function clashTag(text,kind){
 const tag=document.createElement('span')
 tag.className='wj-tag'+(kind?' '+kind:'')
 tag.textContent=text
 return tag
}

function clashReportRow(entry){
 const row=document.createElement('div')
 row.className='wj-clash-entry'
 const {names,pools,tot,mods,broken,win,trial,override,notes,summary}=entry
 if(![0,1].every(i=>names?.[i]&&Array.isArray(pools?.[i])&&Number.isFinite(tot?.[i]))){
  row.textContent=summary
  return row
 }
 const grid=document.createElement('div'),score=document.createElement('div')
 grid.className='wj-clash-grid'
 score.className='wj-clash-score'
 function side(i){
  const el=document.createElement('div'),name=document.createElement('strong'),dice=document.createElement('div')
  el.className='wj-clash-side'
  name.textContent=names[i]
  dice.className='wj-meta'
  dice.textContent='['+pools[i].map((v,j)=>(broken?.[i]===j?'×':'')+v).join('·')+']'+(Number.isFinite(mods?.[i])?' '+sign(mods[i]):'')
  if(entry.direct===i)dice.textContent='未对拼'
  el.append(name,dice)
  return el
 }
 for(const i of [0,1]){
  const points=document.createElement('span')
  points.className=win===-1?'':win===i?'hi':'lo'
  points.textContent=entry.direct===i?'—':tot[i]
  if(i)score.append(' : ')
  score.append(points)
 }
 grid.append(side(0),score,side(1))
 const result=document.createElement('div'),label=document.createElement('span')
 result.className='wj-clash-outcome'
 label.className='wj-meta'
 label.textContent=trial?'试掷':entry.direct!=null?'单向命中':override!=null?'主持人裁定':'拼点结算'
 result.append(label,clashTag(win===-1?'平局':names[win]+' 胜出',win===-1?'':'win'))
 row.append(grid,result)
 if(notes.length){
  const details=document.createElement('div')
  details.className='wj-clash-notes'
  details.textContent=notes.join(' / ')
  row.append(details)
 }
 return row
}
function drawAssignments(board,units,list,selected,photo,title,token,choose){
 const groups=[0,1].map(i=>units.filter(u=>u.side===i&&token(u.id)))
 const rows=Math.max(1,...groups.map(g=>g.length))
 const pos=new Map(),height=rows*60
 const previous=new Set(Array.from(board.querySelectorAll('[data-link]'),g=>g.dataset.link))
 board.className='assignmentMap';board.replaceChildren()
 for(let [i,team] of groups.entries()){
 let col=document.createElement('div');col.className='side'+i;board.append(col)
 team.forEach((u,j)=>{
 let card=document.createElement(choose?'button':'div'),label=document.createElement('span')
 card.className='assignmentCard'
 card.dataset.id=u.id;card.dataset.caption=title(u.id);card.append(photo(token(u.id)),label)
 label.textContent=title(u.id);let sub=document.createElement('small')
 sub.textContent=(i?'乙':'甲')+(j+1)+(u.id.startsWith('demo')?'':' · '+u.id.slice(-4));label.append(sub)
 card.title=title(u.id)+(choose?(token(u.target)?' → '+title(u.target):' · 待命'):'')
 if(choose){card.setAttribute('aria-pressed',String(u.id===selected));card.onclick=()=>choose(u)}
 col.append(card);pos.set(u.id,30*(rows-team.length)+j*60+30)
 })
 }
 let ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg')
 svg.setAttribute('viewBox','0 0 120 '+height);svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');svg.style.height=height+'px'
 svg.classList.add('wj-clash-svg')
 const links=[]
 function highlight(id,only){
  const related=links.filter(l=>only?l===only:l.ids.includes(id))
  svg.classList.toggle('has-hover',!!related.length)
  for(const l of links)l.group.classList.toggle('is-active',related.includes(l))
 }
 for(const card of board.querySelectorAll('.assignmentCard')){
  card.onpointerenter=card.onfocus=()=>highlight(card.dataset.id)
  card.onpointerleave=card.onblur=()=>highlight(selected)
 }
 for(let [index,p] of list.entries()){
  const y=pos.get(p.a.id),z=pos.get(p.b.id)
  if(y==null||z==null)continue
  const group=document.createElementNS(ns,'g'),ids=[p.a.id,p.b.id],link={group,ids}
  links.push(link);svg.append(group)
  group.dataset.link=JSON.stringify([...ids,p.dir])
  group.classList.toggle('fresh',!previous.has(group.dataset.link))
  group.classList.toggle('mutual',p.dir==='both')
  group.onpointerenter=()=>highlight(null,link)
  group.onpointerleave=()=>highlight(selected)
  function add(tag,attrs){
   const el=document.createElementNS(ns,tag)
   for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v)
   group.append(el);return el
  }
  // Split the cubic at t=.5 so both flows travel outward on a mutual link.
  const mid=(y+z)/2
  const d=p.dir==='both'
   ? 'M60 '+mid+' C45.25 '+(y*.75+z*.25)+' 30.5 '+y+' 4 '+y+' M60 '+mid+' C74.75 '+(z*.75+y*.25)+' 89.5 '+z+' 116 '+z
   : p.dir==='b'?'M116 '+z+' C63 '+z+' 57 '+y+' 4 '+y:'M4 '+y+' C57 '+y+' 63 '+z+' 116 '+z
  const attr={fill:'none','stroke-linecap':'round',d}
  const gold='#ffd16c',red='#ff8963',col=p.dir==='a'?gold:p.dir==='b'?red:'#fff1c4'
  add('path',{...attr,class:'link-outline',stroke:'#0b0808','stroke-width':6})
  add('path',{...attr,class:'link-base',pathLength:160,stroke:col,'stroke-width':2.5})
  if(p.dir)add('path',{...attr,class:'link-flow'})
  add('path',{...attr,class:'link-hit',stroke:'transparent','stroke-width':12})
  if(p.dir==='b'||p.dir==='both')add('path',{class:'link-tip',d:'M0 '+y+' l14 -6 -3 6 3 6 Z',fill:red})
  if(p.dir==='a'||p.dir==='both')add('path',{class:'link-tip',d:'M120 '+z+' l-14 -6 3 6 -3 6 Z',fill:gold})
  if(p.dir==='both')add('rect',{class:'clash-diamond',x:56.5,y:mid-3.5,width:7,height:7})
  const x=p.dir==='b'?88:32,t=p.dir==='b'?.76:.24,v=y+(z-y)*t*t*(3-2*t)
  add('circle',{cx:x,cy:v,r:10,fill:'#18120e',stroke:col})
  add('text',{x,y:v+4,'text-anchor':'middle',fill:col,'font-size':p.steps?.length>1?10:13}).textContent=p.steps?.length>1?'×'+p.steps.length:p.steps?.[0]??index+1
 }
 highlight(selected)
 board.insertBefore(svg,board.lastChild)
}

function formationArrows(obr,curve,tag,warn){
 const local=obr.scene.local
 let desired=[],signature='',drawn=null,generation=0,revision=0,running=false,ready=false
 let pulse,phase=0,dpi=150,zoom=1,scaleTimer,unwatch,tracking=0
 // This SDK exposes viewport.getScale but no viewport change event.
 // Poll only when links are displayed and never queue overlapping requests.
 async function measure(scene,watch=++tracking){
  if(!ready||generation!==scene||!desired.length)return
  if(!document.hidden){
   try{
    const value=await obr.viewport.getScale()
    if(!ready||scene!==generation||watch!==tracking)return
    if(Number.isFinite(value)&&value>0&&value!==zoom){zoom=value;revision++;sync()}
   }catch{} // Retain the last valid scale across transient viewport changes.
  }
  if(ready&&scene===generation&&watch===tracking&&desired.length)scaleTimer=setTimeout(()=>measure(scene,watch),120)
 }
 function setDpi(value){
  if(Number.isFinite(value)&&value>0&&value!==dpi){dpi=value;revision++;sync()}
 }
 function stopTracking(){
  clearTimeout(scaleTimer);clearInterval(pulse);unwatch?.();unwatch=null
 }
 function paths({a,b,dir,settled,black,active,dim}){
  if(![a?.x,a?.y,b?.x,b?.y].every(Number.isFinite))return []
  const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)
  if(d<.001)return []
  // Clamp the appearance in screen pixels, then convert to scene coordinates.
  const u=dpi/150
  const size=(n,min,max)=>Math.max(min,Math.min(max,n*u*zoom))/zoom
  const width=size(active||dir==='both'?6:5,active||dir==='both'?2.8:2.3,active||dir==='both'?6:5)
  const edge=size(11,5.5,11),wingLength=size(22,10,22)
  const radius=p=>p.cells*dpi*.55+edge/2
  const ra=radius(a),rb=radius(b)
  const normal=Math.min(54*u,d*.15)
  const clearance=Math.max(ra,rb)+wingLength*1.5
  const bend=d>ra+rb+wingLength*2?normal:Math.max(normal,Math.sqrt(Math.max(0,clearance**2-(d/2)**2)))
  const at=(t,h)=>({x:a.x+dx*t+dy/d*h*4*t*(1-t),y:a.y+dy*t-dx/d*h*4*t*(1-t)})
  // Solve the distance on the curve independently at each token's rim.
  function trim(r){
   let lo=0,hi=1
   for(let i=0;i<16;i++){
    const t=(lo+hi)/2
    if(Math.hypot(d*t,bend*4*t*(1-t))<r)lo=t
    else hi=t
   }
   return hi
  }
  const left=trim(ra),right=1-trim(rb)
  function branch(start,end,h,color,arrow=true){
   const points=Array.from({length:17},(_,i)=>at(start+(end-start)*i/16,h))
   if(arrow){
    const tip=points.at(-1),prev=points.at(-2),angle=Math.atan2(tip.y-prev.y,tip.x-prev.x)
    const wing=side=>({x:tip.x-wingLength*Math.cos(angle+side*.48),y:tip.y-wingLength*Math.sin(angle+side*.48)})
    points.push(wing(-1),tip,wing(1))
   }
   const strength=dim?.3:active?1:settled?.9:1
   const line=(z,w,ink,opacity,pts=points)=>curve().name('外境 · 交锋箭头').layer('DRAWING').locked(true).disableHit(true)
    .metadata({[tag]:true}).zIndex(100+z).points(pts).tension(0).closed(false).fillOpacity(0)
    .strokeWidth(w).strokeColor(ink).strokeOpacity(opacity*strength)
   if(!black)return [line(0,edge,'#211810',.9).build(),line(1,width,active?'#fff1c4':color,1).build()]
   const ink=dir==='both'?'#d45b54':active?'#ffe2a4':'#c8b082'
   const thread=points.slice(0,17),r=size(3,1.6,3)
   const pin=({x,y})=>line(3,size(1,.8,1.5),'#c8b082',1,Array.from({length:12},(_,i)=>({
    x:x+r*Math.cos(i*Math.PI/6),y:y+r*Math.sin(i*Math.PI/6)
   }))).closed(true).fillColor('#0c0c0e').fillOpacity(strength).build()
   return [line(0,edge,'#0c0c0e',.85).build(),line(1,width,ink,active||dir==='both'?1:.92).build(),
    line(2,size(2,1,2),'#efeae0',active?.95:.65,thread).strokeDash([size(10,4,10),size(22,9,22)]).build(),pin(thread[0]),pin(thread.at(-1))]
  }
  if(dir==='both')return [...branch(left,right,bend,'#ffd16c'),...branch(right,left,-bend,'#ff8963')]
  if(dir==='a')return branch(left,right,bend,'#ffd16c')
  if(dir==='b')return branch(right,left,-bend,'#ff8963')
  return branch(left,right,bend,'#e9dbc4',false)
 }
 // Advance only local highlight dashes. Keep the original geometry for every tick.
 async function tick(){
  if(running||!ready||!drawn||document.hidden)return
  const flows=drawn.filter(x=>x.zIndex===102&&x.style.strokeOpacity>.8)
  if(!flows.length)return
  phase=(phase+1)%8
  const offset=new Map(flows.map(({id,points})=>{
   let remain=phase*flows[0].style.strokeDash.reduce((a,b)=>a+b,0)/8,i=1
   for(;i<points.length;i++){
    const a=points[i-1],b=points[i],length=Math.hypot(b.x-a.x,b.y-a.y)
    if(remain<length)return [id,[{x:a.x+(b.x-a.x)*remain/length,y:a.y+(b.y-a.y)*remain/length},...points.slice(i)]]
    remain-=length
   }
   return [id,points]
  }))
  running=true
  const before=revision
  try{await local.updateItems(flows,items=>items.forEach(x=>{x.points=offset.get(x.id)}))}
  catch{clearInterval(pulse)}
  finally{running=false;if(before!==revision)sync()}
 }
 async function sync(){
  if(running||!ready)return
  running=true
  let tried
  try{
   do{
    tried=revision
    const scene=generation
    const old=drawn??(await local.getItems()).filter(it=>it.type==='CURVE'&&it.metadata?.[tag]===true)
    if(scene!==generation)continue
    const next=desired.flatMap(paths)
    if(old.length){
     const retained=old.slice(0,next.length)
     const updates=new Map(retained.map((item,i)=>[item.id,next[i]]))
     if(retained.length)await local.updateItems(retained,items=>items.forEach(item=>{
      const replacement=updates.get(item.id)
      if(replacement){item.points=replacement.points;item.style=replacement.style;item.zIndex=replacement.zIndex}
     }))
     if(scene!==generation)continue
     if(old.length>next.length)await local.deleteItems(old.slice(next.length).map(item=>item.id))
    }
    if(scene!==generation)continue
    if(next.length>old.length)await local.addItems(next.slice(old.length))
    if(scene===generation)drawn=next.map((item,i)=>old[i]?{...item,id:old[i].id}:item)
   }while(ready&&tried!==revision)
  }catch(error){drawn=null;signature='';warn(error)}
  finally{running=false;if(ready&&tried!==revision)sync()}
 }
 window.addEventListener('pagehide',()=>{
  stopTracking();ready=false;generation++
  if(drawn?.length)local.deleteItems(drawn.map(item=>item.id)).catch(()=>{})
 })
 return {
  reset(){stopTracking();generation++;revision++;ready=false;drawn=null;desired=[];signature=''},
  start(){
   const scene=generation
   ready=true
   unwatch=obr.scene.grid.onChange(grid=>{if(scene===generation)setDpi(grid?.dpi)})
   obr.scene.grid.getDpi().then(value=>{if(scene===generation)setDpi(value)}).catch(()=>{})
   measure(scene);sync()
  },
  set(links){
   const key=JSON.stringify(links)
   if(key===signature)return
   clearInterval(pulse)
   if(links.some(x=>x.black&&x.active)&&!matchMedia('(prefers-reduced-motion: reduce)').matches)pulse=setInterval(tick,200)
   const wasEmpty=!desired.length
   signature=key;desired=links;revision++
   if(!links.length){tracking++;clearTimeout(scaleTimer)}
   else if(wasEmpty&&ready)measure(generation)
   sync()
  }
 }
}

function guideBooth(box,groups){
 const tabs=document.createElement('nav');tabs.className='sceneTabs wj-seg-rail';tabs.setAttribute('aria-label','演出席')
 const entries=[[4,'I','战况'],[0,'II','舞台'],[1,'III','音乐'],[2,'IV','场次'],[3,'V','干涉']]
 let current=0,all=false,stamp,prior=0,queued=false,workspace,battle=false,hasPlan=false
 const preferredPane=new Map()
 const words=['先看预览，点「布景」同步给全桌。','播放与暂停影响全桌，收听音量由个人设置。','先选场次，点「开演」同步场景与配乐。','预约后，下一组在公布前等待你确认。','已预选受伤方。核对伤害后记入战报，可跨轮补记。']
 const hint=box.querySelector('.onAir')
 hint.after(tabs)
 const caption=document.createElement('div');caption.className='guideTip';tabs.after(caption)
 function paint(){
 box.classList.toggle('onePane',!all)
 for(let b of tabs.children){
 let i=+b.dataset.index
 b.hidden=groups[i].hidden&&!(i===3&&queued)
 b.setAttribute('aria-pressed',String(!all&&i===current))
 b.classList.toggle('active',!all&&i===current)
 groups[i].classList.toggle('activePane',i===current)
 }
 caption.textContent=all?'':workspace==='config'&&current<3?['修改后保存舞台，试演仅本机可见。','选择配乐后可在场次中保存。','保存新场次，切换到表现层开演。'][current]:
  workspace==='live'&&!battle&&current<3?'开始演出或开战后，可向全桌同步。':
  workspace==='live'&&current===2&&hasPlan?'按步播出，或连播本组。遇到提问时等回应。':words[current]
 }
 function show(i){
 if(groups[i].hidden)i=entries.find(([j])=>!groups[j].hidden)?.[0]??i
 current=i;groups[i].open=true;paint()
 }
 for(let [i,index,label] of entries){
 let b=document.createElement('button');b.dataset.index=i;segmentLabel(b,index,label)
 b.onclick=()=>{if(workspace&&!queued)preferredPane.set(workspace,i);show(i);if(all)groups[i].scrollIntoView({block:'nearest'})}
 tabs.append(b)
 }
 const toggle=document.createElement('button')
 toggle.onclick=()=>{all=!all;toggle.textContent=all?'分栏':'展开全部';paint()}
 toggle.textContent='展开全部';box.querySelector('.boothBar').append(toggle)
 const scene=document.createElement('div');scene.className='sceneWindow'
 scene.innerHTML='<canvas width="840" height="246"></canvas><div><small>STAGE　/　本机预览</small><b></b></div>'
 groups[0].querySelector('summary').after(scene)
 const canvas=scene.querySelector('canvas'),pen=canvas.getContext('2d'),weather=box.querySelector('.weather')
 const ranges=()=>[...box.querySelectorAll('.faders input')]
 let timer=0
 function draw(){
 scene.querySelector('b').textContent=box.querySelector('.stageName')?.value||weather.value
 pen.clearRect(0,0,840,246)
 paintVillage(pen,840,246,{layers:box.layers?.()||ranges().map(x=>Number(x.value)),speed:1},performance.now())
 paintFront(pen,840,246,box.front(),performance.now())
 }
 const visible=new IntersectionObserver(([e])=>{
 clearInterval(timer);if(e.isIntersecting){draw();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)timer=setInterval(draw,80)}
 })
 box.addEventListener('input',draw);visible.observe(scene);weather.addEventListener('change',draw)
 window.addEventListener('pagehide',()=>{clearInterval(timer);visible.disconnect()},{once:true})
 return {
 layout(){
 if(groups[current].hidden)current=entries.find(([i])=>!groups[i].hidden)?.[0]??0
 if(!all)groups[current].open=true
 paint()
 },
 update(view){
 const changed=battle!==view.battle||hasPlan!==!!view.encounter
 battle=view.battle;hasPlan=!!view.encounter
 let id=view.review?.nonce
 if(workspace!==view.workspace&&!queued){
  workspace=view.workspace
  if(workspace){all=false;toggle.textContent='展开全部';show(preferredPane.get(workspace)??(workspace==='live'?2:workspace==='log'?4:0))}
 }
 const last=view.ruling.logs.at(-1)?.key
 if(id&&!queued){prior=current;queued=true;groups[3].hidden=false;show(3)}
 if(!id&&queued){queued=false;show(prior)}
 if(last&&last!==stamp&&!queued&&workspace!=='config'&&!groups[4].hidden)show(4)
 stamp=last
 if(changed)paint()
 }
 }
}

function mountStageEditor(box,pane,sliders,wind){
 const q=s=>box.querySelector(s),kind=q('.frontType'),region=q('.frontMap'),actor=q('.actor'),target=q('.emberTarget')
 const root=document.createElement('div');root.className='studio'
 root.innerHTML=`
 <div class="studioNav"><button>预设库</button><button>效果层</button><button>棋子演出</button><button class="skyTab">天气</button></div>
 <div class="stageFile">
 <div class="boothRow"><input class="stageName" placeholder="舞台名称" maxlength="36"><button class="saveStage">保存</button><button class="copyStage">另存为</button></div>
 <small class="fileState" role="status"></small></div>
 <section><h4>我的舞台　/　本机保存</h4>
 <div class="boothRow"><select class="stageList"></select><button class="loadStage">编辑</button><button class="deleteStage">删除</button></div>
 <div class="boothRow"><button class="blankStage">新建空白</button><button class="readLive">读取现场</button></div>
 <h4>病村模板　/　复制到草稿</h4><div class="templates boothRow"><button>使用模板</button></div></section>
 <section><h4>持续效果　/　单击图层编辑</h4>
 <div class="boothRow"><select class="layerPick"></select><button class="addLayer">＋ 添加效果</button></div>
 <div class="layerStack"></div><div class="layerProps"><h4></h4>
 <div class="skyProps"><div class="boothRow"><select class="engine"><option value="native">原版 Weather</option><option value="local">外境天气</option></select><button class="readSky">读取地图天气</button></div>
 <div class="skyLevels"></div><small class="skyNote"></small></div></div></section>
 <section class="castPane"><h4>01　起点　/　登场棋子</h4>
 <div class="boothRow castSource"><button data-op="locate">定位起点</button><button class="swapCast">互换</button></div>
 <h4>02　目标　/　Embers 落点</h4><div class="boothRow castDest"><button>选中作目标</button></div>
 <b class="route"></b><h4>03　临时演出　/　登场与短时特效</h4><div class="boothRow"><select class="castMode"><option value="live">正式 · 全桌</option><option value="test">排练 · 仅本机</option></select><button data-op="stopPreview">停试演</button></div><small>Embers 仅支持全桌播放，排练时禁用。</small></section>
 <section class="weatherPage"><h4>地图天气　/　选择后加入草稿</h4>
 <div class="skyKinds"></div><div class="boothRow"><strong class="skyState"></strong><button class="skyToggle">暂停</button><button class="skyRemove">移除天气</button></div>
 <small class="skyHelp">选择上方天气，再点「布景 · 全桌」同步。</small></section>
 <div class="boothRow studioPublish"><button data-op="previewStage">本机试演 6 秒</button><button data-op="stopPreview">停试演</button></div>`
 pane.append(root)
 const tabs=[...root.querySelectorAll('.studioNav button')],pages=[...root.querySelectorAll('section')]
 let activePage=0
 function tab(index){
  activePage=index
  if(index===3)q('.weatherPage').append(q('.skyProps'))
  else q('.layerProps h4').after(q('.skyProps'))

  if(view)render()
  tabs.forEach((b,i)=>{b.setAttribute('aria-pressed',i===index);pages[i].hidden=i!==index})
  for(const el of [q('.stageFile'),q('.sceneWindow'),q('.studioPublish')])el.hidden=index===2
 }
 tabs.forEach((b,i)=>b.onclick=()=>{tab(i);cacheStage()})
 const template=q('.weather').parentElement
 const templates=q('.weather').cloneNode(true);templates.className='templateOptions'
 q('.weather').add(new Option('自定义舞台','无动效'));q('.weather').hidden=true;q('.templates').prepend(templates,q('.weather'));pages[0].append(q('.weatherShortcuts'))
 q('.studioPublish').append(q('[data-op=scene]'),q('[data-op=clear]'));template.remove()
 q('[data-op=scene]').textContent='布景 · 全桌'
 q('.layerProps').append(q('.faders'))
 q('.skyLevels').before(kind.parentElement,q('.windBank'))
 const source=actor.parentElement
 q('.castSource').before(source);q('[data-op=follow]').textContent='选中作起点'
 q('.castDest').prepend(target)
 pages[2].append(q('.caption').parentElement,q('.fxKeys'),q('.embersRow'))
 const name=q('.stageName'),list=q('.stageList'),engine=q('.engine'),pick=q('.layerPick'),status=q('.fileState')
 const labels=['雾','干花','余火','血色','天气']
 const levels=[['angle','风向',['东 →','东南 ↘','南 ↓','西南 ↙','西 ←','西北 ↖','北 ↑','东北 ↗']],['wind','风速',['低','中','高','最大']],['density','密度',['低','中','高','最大']]]
 let key='',files=[],id='',flags=[],selected=-1,view,dirty=false,missing=''
 const say=t=>status.textContent=t
 for(const type of climateTypes.slice(1)){
  const button=document.createElement('button')
  button.textContent=type
  button.onclick=()=>{
   if(flags[4]==null)setSky(null)
   kind.value=type;flags[4]=true;selected=4;changed();render()
  }
  q('.skyKinds').append(button)
 }
 q('.skyToggle').onclick=()=>{flags[4]=!flags[4];changed();render()}
 q('.skyRemove').onclick=()=>{flags[4]=null;selected=flags.findIndex(x=>x!=null);changed();render()}
 tab(0)
 let localStamp='',restoring=false
 function cacheStage(){
  if(restoring||!key||!view)return
  try{
   const snapshot={id,name:name.value,preset:q('.weather').value,flags,layers:sliders.map(r=>+r.value),
    front:flags[4]==null?null:{kind:kind.value,official:engine.value==='native',map:missing||box.skyRegion||'',screen:!missing&&!box.skyRegion,
     ...Object.fromEntries(Object.entries(wind).map(([k,r])=>[k,+r.value]))},
    selected,activePage,dirty,base:id?files.find(f=>f.id===id):null}
   const raw=JSON.stringify(snapshot)
   sessionStorage.setItem(key+'/draft',raw);localStamp=raw
  }catch{say('当前标签无法缓存草稿，请手动保存')}
 }
 function restoreStage(){
  let raw
  try{raw=sessionStorage.getItem(key+'/draft')}catch{return false}
  if(!raw||raw===localStamp)return false
  restoring=true
  try{
   const snapshot=JSON.parse(raw)
   if(!Array.isArray(snapshot.flags)||snapshot.flags.length!==5||!Array.isArray(snapshot.layers)||snapshot.layers.length!==4)return false
   const current=files.find(f=>f.id===snapshot.id)
   const conflict=snapshot.id&&JSON.stringify(current)!==JSON.stringify(snapshot.base)
   if(conflict&&!snapshot.dirty)return false
   if(conflict){snapshot.id='';snapshot.name=(snapshot.name||'').slice(0,30)+' 恢复稿'}
   load(snapshot);selected=snapshot.selected;dirty=snapshot.dirty
   tab(snapshot.activePage);localStamp=raw
   say(conflict?'原舞台已变化，恢复为独立草稿':dirty?'已恢复标签页草稿 · 未发布':'已恢复本机预览')
   return true
  }catch{return false}finally{restoring=false}
 }
 function changed(){dirty=true;say('● 未保存 · 仅预览，布景后同步');cacheStage()}
 function check(text,action){
  const row=document.createElement('div');row.className='stageConfirm'
  const yes=document.createElement('button'),no=document.createElement('button')
  yes.textContent='确认';no.textContent='取消';row.append(text,yes,no)
  yes.onclick=()=>{row.remove();action()};no.onclick=()=>row.remove()
  q('.stageConfirm')?.remove();q('.stageFile').after(row)
 }
 const replaceDraft=fn=>{
  const replace=()=>{fn();cacheStage()}
  if(dirty)check('丢弃当前未保存的修改？',replace);else replace()
 }
 function weatherUI(){
  const native=engine.value==='native'
  q('.windBank').hidden=native
  q('.skyLevels').hidden=!native
  q('.skyNote').textContent=missing?'原地图缺失，请重新选择范围':native?'需在房间启用 Weather。小窗为示意，布景后由官方渲染。':'外境自带效果，支持全屏和连续调节。'
  for(const [k] of levels){
   const n=k==='angle'?Math.round(wind[k].value/45)%8:Math.max(0,Math.round(wind[k].value/25)-1)
   q('.level-'+k).selectedIndex=n
  }
 }
 for(const [k,label,values] of levels){
  const field=document.createElement('label'),s=document.createElement('select')
  s.className='level-'+k
  values.forEach(v=>s.add(new Option(v)))
  s.onchange=()=>{wind[k].value=k==='angle'?s.selectedIndex*45:(s.selectedIndex+1)*25;wind[k].oninput();changed()}
  field.append(label,s);q('.skyLevels').append(field)
 }
 function setSky(s){
  kind.value=s?.kind||'落雪'
  engine.value=s?s.official?'native':'local':view?.maps?.length?'native':'local'
  const map=s?.screen?'@screen':s?.map||view?.maps?.[0]?.[0]||'@screen'
  box.skyRegion=map==='@screen'?'':map;region.value=map;missing=region.value?'':map
  for(const [k,r] of Object.entries(wind)){r.value=s?.[k]??({angle:135,wind:25,density:75})[k];r.oninput()}
  weatherUI()
 }
 function render(){
  const stack=q('.layerStack');stack.replaceChildren();pick.replaceChildren()
  labels.forEach((label,i)=>{
   if(flags[i]==null){pick.add(new Option(label,i));return}
   const row=document.createElement('div'),toggle=document.createElement('input'),edit=document.createElement('button'),remove=document.createElement('button')
   row.className='boothRow';toggle.type='checkbox';toggle.checked=flags[i];toggle.title='启用或暂停'
   toggle.onchange=()=>{flags[i]=toggle.checked;changed();render()}
   edit.textContent=label+'　'+(i===4?kind.value:sliders[i].value+'%')+(flags[i]?'':'　已暂停')
   edit.setAttribute('aria-pressed',i===selected);edit.onclick=()=>{selected=i;render();cacheStage()}
   remove.textContent='移除';remove.onclick=()=>{flags[i]=null;if(i===selected)selected=flags.findIndex(x=>x!=null);changed();render()}
   row.append(toggle,edit,remove);stack.append(row)
  })
  pick.parentElement.hidden=!pick.length
  q('.layerProps').hidden=selected<0
  q('.layerProps h4').textContent=(labels[selected]||'')+'　/　属性'
  sliders.forEach((r,i)=>r.parentElement.hidden=i!==selected)
  q('.faders').hidden=selected===4;q('.skyProps').hidden=activePage===3?flags[4]==null:selected!==4
  q('.skyToggle').hidden=q('.skyRemove').hidden=flags[4]==null
  q('.skyToggle').textContent=flags[4]?'暂停':'恢复'
  q('.skyState').textContent=flags[4]==null?'未添加天气':kind.value+(flags[4]?' · 已启用':' · 已暂停')
  q('.skyHelp').hidden=flags[4]!=null
  for(const b of q('.skyKinds').children)b.setAttribute('aria-pressed',flags[4]!=null&&kind.value===b.textContent)
  weatherUI()
 }
 function refresh(){
  list.replaceChildren();files.forEach(f=>list.add(new Option(f.name,f.id)))
  list.value=id||files[0]?.id||''
  q('.loadStage').disabled=q('.deleteStage').disabled=!files.length
 }
 function load(f){
  id=f.id||'';name.value=f.name||'';q('.weather').value=f.preset||'无动效'
  const values=f.layers||villagePresets[f.preset]||[0,0,0,0]
  sliders.forEach((r,i)=>{r.value=values[i];r.oninput()})
  flags=f.flags?.slice()||[...values.map(v=>v?true:null),f.front?true:null]
  selected=flags[4]!=null?4:flags.findIndex(x=>x!=null)
  setSky(f.front);refresh();render();dirty=false;say(id?'已打开 · '+f.name:'新草稿 · 保存到本机')
 }
 function write(next){
  try{localStorage.setItem(key,JSON.stringify(next));files=next;return true}catch{say('保存失败，请检查浏览器存储');return false}
 }
 function save(copy){
  if(!name.value.trim()){say('请填写舞台名称');name.focus();return}
  let title=name.value.trim()
  if(copy&&files.some(f=>f.name===title))title+=' 副本'
  if(files.some(f=>f.name===title&&(copy||f.id!==id)))return say('名称已存在，请修改名称')
  if(flags[4]!=null&&(missing||!region.value||engine.value==='native'&&region.value==='@screen'))return say('请重新选择天气区域')
  const f={id:copy||!id?crypto.randomUUID():id,name:title,preset:q('.weather').value,flags,layers:sliders.map(r=>+r.value),front:flags[4]!=null?box.front(true):null}
  if(write(files.filter(v=>v.id!==f.id).concat(f))){load(f);cacheStage();say('已保存 · '+title)}
 }
 q('.saveStage').onclick=()=>save(false);q('.copyStage').onclick=()=>save(true)
 q('.loadStage').onclick=()=>replaceDraft(()=>{load(files.find(f=>f.id===list.value));tab(1)})
 q('.deleteStage').onclick=()=>{
  const f=files.find(f=>f.id===list.value)
  check('删除「'+f.name+'」？',()=>{if(write(files.filter(v=>v!==f))){if(id===f.id){id='';dirty=true}refresh();cacheStage();say('已删除，现场保持不变')}})
 }
 q('.blankStage').onclick=()=>replaceDraft(()=>{load({});tab(1)})
 q('.readLive').onclick=()=>replaceDraft(()=>{load({...view.base,name:'现场副本'});tab(1)})
 q('.templates button').onclick=()=>replaceDraft(()=>{load({preset:templates.value,name:templates.value});tab(1)})
 for(const b of q('.weatherShortcuts').children){
  const fill=b.onclick
  b.onclick=()=>replaceDraft(()=>{setSky(null);fill();load({name:b.textContent,preset:q('.weather').value,front:box.front(true)});tab(1)})
 }
 q('.addLayer').onclick=()=>{
  selected=+pick.value;flags[selected]=true
  if(selected===4)setSky(null)
  else{sliders[selected].value=50;sliders[selected].oninput()}
  changed();render()
 }
 q('.readSky').onclick=()=>{
  const s=importSky(view.maps.find(m=>m[0]===region.value)?.[2],region.value)
  if(!s)return say('该区域没有原版天气')
  setSky(s);changed();render()
 }
 engine.onchange=()=>{if(engine.value==='native'&&region.value==='@screen'&&view.maps.length)region.value=view.maps[0][0];box.skyRegion=region.value==='@screen'?'':region.value;weatherUI();changed()}
 region.onchange=()=>{box.skyRegion=region.value==='@screen'?'':region.value;missing='';if(region.value==='@screen')engine.value='local'
  if(view.maps.find(m=>m[0]===region.value)?.[3]==='FOG')engine.value='native'
  weatherUI();changed()}
 kind.options[0].disabled=true;kind.onchange=()=>{changed();render()}
 name.oninput=changed
 for(const r of [...sliders,...Object.values(wind)])r.addEventListener('input',()=>{changed();render()})
 const route=()=>q('.route').textContent=(actor.selectedOptions[0]?.textContent||'')+'　→　'+(target.selectedOptions[0]?.textContent||'')
 actor.onchange=target.onchange=route
 function take(s){
  if(!view.mapPick||![...s.options].some(o=>o.value===view.mapPick))return q('.route').textContent='请先在地图上选中一枚可用棋子'
  s.value=view.mapPick;route()
 }
 q('.castMode').onchange=()=>{q('.embersRow').hidden=!view.native||q('.castMode').value==='test'}
 q('.castDest button').onclick=()=>take(target)
 q('.swapCast').onclick=()=>{const a=actor.value;actor.value=target.value;target.value=a;route()}
 const raw=box.front
 box.front=force=>{
  if(!force&&!flags[4])return null
  const s=raw();if(!s||engine.value!=='native')return s
  return importSky(nativeSky(s),region.value)
 }
 box.layers=()=>sliders.map((r,i)=>flags[i]?+r.value:0)
 return {take:()=>take(actor),valid(){
  if(!flags[4])return true
  if(!region.value||missing||engine.value==='native'&&region.value==='@screen'||engine.value==='local'&&view.maps.find(m=>m[0]===region.value)?.[3]==='FOG'){
   say('请选择兼容的地图区域，原版天气需要地图或雾区');return false
  }
  return true
 },update(v,owner){
  view=v;route();q('.castMode').onchange()
  if(flags[4]!=null&&box.skyRegion&&!v.maps.some(m=>m[0]===box.skyRegion)){
   missing=box.skyRegion;region.value='';weatherUI()
  }else if(missing&&v.maps.some(m=>m[0]===missing)){region.value=missing;missing='';weatherUI()}
  const first=key!==owner+'stages'
  if(first){key=owner+'stages';localStamp=''}
  let changedWindow=false
  try{const raw=sessionStorage.getItem(key+'/draft');changedWindow=!!raw&&raw!==localStamp}catch{}
  if(first||changedWindow){
   try{files=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(files))files=[]}catch{files=[]}
   if(!restoreStage()&&first)load(v.base?.layers||v.base?.front?v.base:{preset:Object.keys(villagePresets)[0]})
  }
 }}
}

// Weather v1 metadata interoperability. Only the GM publishes changes.
const nativeSkyKey='rodeo.owlbear.weather/weather',skyBackup='cn.westmarch/weather-backup'
const nativeKinds=['','RAIN','SNOW','FIRE','BLOOM','SAND','CLOUD']
function nativeSky(s){
 const a=Math.round(s.angle/45)*Math.PI/4
 const level=v=>Math.max(1,Math.min(4,Math.round(v/25)))
 return {type:nativeKinds[climateTypes.indexOf(s.kind)],speed:level(s.wind),density:level(s.density),direction:{x:Math.round(Math.cos(a)),y:-Math.round(Math.sin(a))}}
}
function importSky(config,map){
 const kind=climateTypes[nativeKinds.indexOf(config?.type)]
 if(!kind)return null
 const {x,y}=config.direction||{x:-1,y:-1}
 return skyConfig({kind,map,official:true,angle:(Math.round(Math.atan2(-y,x)*4/Math.PI)*45+360)%360,wind:(config.speed??1)*25,density:(config.density??3)*25})
}
async function publishSky(obr,front){
 const target=front?.official?front.map:''
 const maps=await obr.scene.items.getItems(t=>t.id===target||!!t.metadata?.[skyBackup])
 if(target&&!maps.some(m=>m.id===target&&['MAP','FOG'].includes(m.layer)))throw Error('天气区域已失效，请重新选择')
 if(!maps.length)return
 if(await obr.player.getRole()!=='GM')throw Error('需要主持人权限')
 const matches=(a,b)=>a&&b&&a.type===b.type&&a.speed===b.speed&&a.density===b.density&&a.direction?.x===b.direction?.x&&a.direction?.y===b.direction?.y
 await obr.scene.items.updateItems(maps,items=>{
  for(const m of items){
   const meta=m.metadata,prev=meta[skyBackup],now=meta[nativeSkyKey]
   const owns=matches(prev?.sent,now)
   if(m.id===target){
    meta[skyBackup]={before:owns?prev.before:now||null,sent:nativeSky(front)}
    meta[nativeSkyKey]=nativeSky(front)
   }else if(prev){
    if(owns){
     if(prev.before)meta[nativeSkyKey]=prev.before
     else delete meta[nativeSkyKey]
    }
    delete meta[skyBackup]
   }
  }
 })
}

// The GM owns the plan. Only the current public cue and phase are published.
const rehearsalTimes=[1,2,3,5,6,10,15,30,60]
function timedStepTitle(step){
 return step.title+(step.rehearseSeconds==null?'':step.rehearseSeconds===0?' · 手动':' · '+step.rehearseSeconds+' 秒')
}
function encounterEditor({work,control,field,cueCard,book,save,draftPrefix,units,maps=[],stages,slots,external=[],motifs,resolve,inspect,initial,startIndex=0}){
 const {area,button,status}=work('战斗遭遇 · 编排')
 area.dataset.private='true'
 const plans=[...(book.encounters||[])]
 const choose=field(area,'遭遇库',[['','新建遭遇'],...plans.map(p=>[p.id,p.name])],initial)
 const name=control(area,'遭遇名','',32)
 const menu=document.createElement('div'),sequence=document.createElement('div')
 area.append(menu,sequence)
 const title=control(area,'步骤名','',26)
 const who=field(area,'主角',[['','无指定棋子'],...units])
 const phase=field(area,'阶段档案',[])
 const source=field(area,'布景来源',[['','保持当前'],...stages.map((v,i)=>['s'+i,'舞台 · '+v.name]),...slots.map((v,i)=>['c'+i,'场次 · '+v.name])])
 const fx=field(area,'登场效果',[['','沿用场次'],...motifs.slice(1)])
 const motif=field(area,'主角命中特效',[['','沿用招式'],...motifs.slice(1)])
 const caption=control(area,'登场字幕','',44,true)
 caption.rows=2
 const sample=document.createElement('details'),head=document.createElement('summary'),card=document.createElement('div')
 head.textContent='查看本步画面和字幕 · 仅本机'
 card.className='packagePreview'
 sample.className='stepPreview';sample.append(head,card);area.append(sample)
 const draw=cueCard(card)
 function previewDraft(){
  if(!sample.open)return
  const prior=draft.slice(0,index<0?draft.length:index).reverse().find(s=>s.cue)?.cue
  draw(readStep(),prior,new Map(castOptions(book.packs?.find(p=>p.key===active))))
 }
 sample.ontoggle=previewDraft
 const memo=control(area,'主持人提词 · 不公开','',360,true)
 memo.rows=2;memo.placeholder='只在主持人演出席显示，不加入单场遭遇包'
 const flagged=field(area,'排练标记',[['','无'],['check','待复查 · 提醒我开场前检查']],'')
 const timing=field(area,'整场试演停留',[['','跟随全场时长'],['0','手动推进'],...rehearsalTimes.map(n=>[String(n),n+' 秒'])],'')
 timing.title='仅影响本机整场试演。正式播出仍由主持人逐步执行。'
 const storyEdit=storyStepEditor(area,control,field)
 function loadNotes(step){storyEdit.load(step);timing.value=String(step.rehearseSeconds??'');memo.value=step.memo||'';flagged.value=step.flagged?'check':''}
 const tip=document.createElement('small')
 tip.textContent='舞台或场次保存为快照，阶段按档案关联，忽略档案原有的场次联动。主角命中特效仅在本步骤生效。'
 area.append(tip)
 let draft=[],index=-1,active='',dirty=false
 const undo=[],redo=[]
 let loading=false,copyRequired=false,pendingDraft=null
 const recovery=document.createElement('div')
 recovery.className='draftRecovery';menu.before(recovery)
 function protectDraft(lock){
  for(const el of area.children){
   if(el===recovery||el.contains(choose))continue
   el.inert=lock
  }
  if(lock)badge.textContent='请先处理上方草稿'
 }
 const storageKey=()=>draftPrefix+(active||'@new')
 function clearDraft(){
  try{localStorage.removeItem(storageKey())}catch{}
  recovery.replaceChildren();pendingDraft=null;protectDraft(false)
 }
 function cacheDraft(){
  if(loading||pendingDraft||!draftPrefix)return
  if(!changed()){clearDraft();return}
  try{
   const data={time:Date.now(),base:plans.find(p=>p.id===active)||null,name:name.value,steps:draft,index,
    copyRequired,form:dirty?readStep():null,rawTitle:title.value,rawMemo:memo.value,rawCaption:caption.value}
   localStorage.setItem(storageKey(),JSON.stringify(data))
   badge.textContent=draft.length+' 步 · 已缓存草稿'
  }catch{badge.textContent='草稿缓存失败，请手动保存'}
 }
 function offerDraft(){
  recovery.replaceChildren();pendingDraft=null;protectDraft(false)
  if(!draftPrefix)return
  try{pendingDraft=JSON.parse(localStorage.getItem(storageKey())||'null')}catch{}
  const d=pendingDraft
  if(!d||!Array.isArray(d.steps)){pendingDraft=null;return}
  const conflict=d.copyRequired||JSON.stringify(d.base)!==JSON.stringify(plans.find(p=>p.id===active)||null)
  const label=document.createElement('p')
  label.textContent='未完成草稿 · '+new Date(d.time).toLocaleString()+(conflict?' · 正式方案已变化，只能另存':'')
  label.append('。恢复后继续编辑，或丢弃缓存再从已保存版本开始。')
  protectDraft(true)
  recovery.append(label,button('恢复草稿',()=>{
   if(changed())return '当前已有新修改，请先另存或重新打开'
   loading=true;pendingDraft=null;recovery.replaceChildren();protectDraft(false)
   try{
    draft=d.steps;name.value=d.name;copyRequired=conflict
    edit(d.index)
    if(d.form){
     const f=d.form
     title.value=d.rawTitle;select(who,f.actor);phases(f.profile);fx.value=f.fx;motif.value=f.motif;caption.value=d.rawCaption??f.caption;loadNotes(f);memo.value=d.rawMemo??memo.value
     if(f.cue){
      source.querySelector('[value="keep"]')?.remove()
      source.add(new Option('草稿快照 · '+f.cue.name,'keep'));source.value='keep'
      source.cachedCue=f.cue
     }else source.value=''
     dirty=true
    }
   }finally{loading=false}
   updateHistory();return conflict?'已恢复，请另存副本':'已恢复，尚未写入正式方案'
  }),button('丢弃缓存',()=>{
   confirmAction('清除这份缓存？',()=>{clearDraft();updateHistory()},recovery)
  }))
 }
 const rebind=document.createElement('div')
 rebind.className='planRemap';sequence.before(rebind)
 const history=document.createElement('div')
 history.className='planHistory'
 function historyButton(label,from,to){
  const b=document.createElement('button')
  b.textContent=label;b.onclick=()=>{status.textContent=restore(from,to)||''}
  return b
 }
 const back=historyButton('撤销',undo,redo),forward=historyButton('重做',redo,undo)
 const badge=document.createElement('small')
 history.append(back,forward,button('复制步骤',()=>{
  if(dirty)capture()
  if(index<0)return '请先选择一个步骤'
  remember()
  const copy=structuredClone(draft[index])
  copy.title=copy.title.slice(0,23)+' 副本'
  draft.splice(index+1,0,copy);edit(index+1)
  return '已复制到下一步'
 }),badge)
 const filter=document.createElement('div'),search=document.createElement('input')
 const flags=button('只看待复查',()=>{
  flags.setAttribute('aria-pressed',String(flags.getAttribute('aria-pressed')!=='true'));filterSteps()
 })
 const count=document.createElement('small')
 filter.className='stepFilter';sequence.className='stepList'
 search.type='search';search.placeholder='搜步骤、角色、配乐等';search.title='空格组合多个关键词 · Ctrl+F 定位搜索'
 area.onkeydown=e=>{
  if(pendingDraft||filter.hidden||e.isComposing||e.altKey||e.shiftKey||!(e.ctrlKey||e.metaKey)||e.key.toLowerCase()!=='f')return
  e.preventDefault();search.focus();search.select()
 }
 search.setAttribute('aria-label','搜索遭遇步骤')
 search.oninput=filterSteps;count.setAttribute('role','status')
 filter.append(search,flags,count)
 sequence.before(history,filter)
 function filterSteps(){
  const term=search.value.trim().toLowerCase(),only=flags.getAttribute('aria-pressed')==='true'
  let matches=0
  const terms=term.split(/\s+/)
  const actors=new Map([...castOptions(book.packs?.find(p=>p.key===active)),...units])
  const regions=new Map(maps)
  draft.forEach((step,i)=>{
   const c=step.cue
   const music=c?.link?external.find(s=>s.url===c.link)?.title:stationCues[c?.slot]?.[0]
   const phaseName=step.profile&&book.profiles?.find(p=>p.id===step.actor&&p.key===step.profile)?.phase
   const text=[i+1,step.title,step.caption,step.memo,c?.name,c?.caption,step.fx,step.motif,
    actors.get(step.actor),actors.get(c?.actor),phaseName,c?.effect,c?.preset,c?.front?.kind,
    regions.get(c?.front?.map),music].join(' ').toLowerCase()
   const show=(!only||step.flagged)&&terms.every(t=>text.includes(t))
   sequence.children[i].hidden=!show
   if(show)matches++
  })
  filter.hidden=draft.length<2&&!term&&!only
  count.textContent=term||only?matches+' / '+draft.length+' 步 · 编辑位置保持不变':''
 }
 function snapshot(){return {steps:structuredClone(draft),index}}
 function remember(){
  undo.push(snapshot());if(undo.length>40)undo.shift()
  redo.length=0
 }
 function updateHistory(){
  previewDraft()
  back.disabled=!undo.length;forward.disabled=!redo.length
  badge.textContent=draft.length+' 步 · '+(changed()?'未保存':'已同步到本机')
  cacheDraft()
 }
 function restore(from,to){
  if(!from.length)return
  if(dirty)return '请先更新当前步骤，输入框内可用 Ctrl+Z 撤销文字'
  to.push(snapshot())
  const prior=from.pop();draft=prior.steps;edit(prior.index)
  return '仅调整草稿 · 已播出内容不变'
 }
 function phases(value=''){
  phase.replaceChildren(new Option('不改变阶段',''))
  for(const p of book.profiles||[])if(p.id===who.value)phase.add(new Option(p.phase,p.key))
  select(phase,value)
 }
 function select(s,value){
  if(value&&![...s.options].some(o=>o.value===value))s.add(new Option('已失效 · 请重选',value))
  s.value=value||''
 }
 who.onchange=()=>phases()
 function edit(i){
  index=i;source.cachedCue=null;rebind.replaceChildren()
  const entry=draft[i]||{}
  title.value=entry.title||'';select(who,entry.actor);phases(entry.profile)
  fx.value=entry.fx||'';motif.value=entry.motif||'';caption.value=entry.caption||'';loadNotes(entry)
  source.querySelector('[value="keep"]')?.remove()
  if(entry.cue)source.add(new Option('保留快照 · '+entry.cue.name,'keep'))
  source.value=entry.cue?'keep':''
  sequence.replaceChildren()
  draft.forEach((line,j)=>{
   const row=button((line.flagged?'⚑ ':'')+(j+1)+'　'+timedStepTitle(line),()=>{if(dirty)capture();edit(j);return '正在编辑 '+line.title})
   row.classList.toggle('goCue',j===index);sequence.append(row)
  })
  filterSteps()
  update.textContent=i<0?'添加步骤':'更新步骤'
  dirty=false;updateHistory()
 }
 function load(id){
  menu.querySelector('.stageConfirm')?.remove()
  loading=true;copyRequired=false;undo.length=redo.length=0
  active=id;choose.value=id;search.value='';flags.setAttribute('aria-pressed','false')
  who.replaceChildren(new Option('无指定棋子',''))
  for(const [k,label] of [...castOptions(book.packs?.find(p=>p.key===id)),...units])who.add(new Option(label,k))
  const p=plans.find(x=>x.id===id)
  name.value=p?.name||'';draft=structuredClone(p?.steps||[])
  edit(draft.length?0:-1);loading=false;offerDraft()
 }
 area.oninput=e=>{if(rebind.contains(e.target)||filter.contains(e.target))return;if(e.target!==choose&&e.target!==name)dirty=true;updateHistory()}
 function confirmAction(text,run,target=menu){
  const row=document.createElement('div')
  row.className='stageConfirm'
  const yes=button('确认',()=>{row.remove();run()}),no=button('取消',()=>row.remove())
  row.append(text,yes,no);target.querySelector('.stageConfirm')?.remove();target.append(row)
 }
 choose.onchange=()=>{
  const next=choose.value
  if(changed()){choose.value=active;confirmAction('离开当前草稿并切换遭遇？',()=>load(next))}
  else load(next)
 }
 function changed(){
  const p=plans.find(v=>v.id===active)
  return dirty||name.value!==(p?.name||'')||JSON.stringify(draft)!==JSON.stringify(p?.steps||[])
 }
 function readStep(){
  const src=source.value
  let cue=null
  if(src==='keep')cue=source.cachedCue||draft[index]?.cue
  else if(src){
   const stage=src.startsWith('s'),s=(stage?stages:slots)[Number(src.slice(1))]
   cue={name:s.name,preset:s.preset||'无动效',layers:s.layers?.map((n,i)=>s.flags&&!s.flags[i]?0:n),
    front:s.flags&&!s.flags[4]?null:skyConfig(s.front),stage}
   if(!stage)Object.assign(cue,{actor:s.actor,caption:s.caption,effect:s.effect,slot:s.slot,bed:s.bed,link:s.link})
  }
  const step={title:title.value.trim()||phase.selectedOptions[0]?.value&&phase.selectedOptions[0].text||cue?.name||'步骤 '+(index<0?draft.length+1:index+1),
   actor:who.value,profile:phase.value,fx:fx.value,motif:motif.value,caption:caption.value.trim(),cue}
  storyEdit.save(step)
  if(memo.value.trim())step.memo=memo.value.trim()
  if(flagged.value)step.flagged=true
  if(timing.value!=='')step.rehearseSeconds=Number(timing.value)
  return step
 }
 function capture(){
  const step=readStep()
  if(!validStoryStep(step))throw Error('请核对停留秒数、私密线索标题和正文')
  if(step.motif&&!step.actor)throw Error('请为命中特效指定棋子')
  if(!step.actor&&!step.cue&&!step.fx&&!step.caption)throw Error('请先选择棋子或布景')
  if(index>=0&&JSON.stringify(draft[index])===JSON.stringify(step)){edit(index);return}
  remember()
  if(index<0)index=draft.length
  draft[index]=step;edit(index)
 }
 const update=button('添加步骤',()=>{capture();return '步骤已写入草稿，请保存遭遇'})
 function move(n){
  if(index<0||!draft[index+n])return
  if(dirty)capture()
  remember()
  const [entry]=draft.splice(index,1);draft.splice(index+n,0,entry);edit(index+n)
 }
 function check(){
  if(!draft.length)throw Error('请添加至少一个步骤')
  const problems=[]
  draft.forEach((s,i)=>{try{resolve(s,active)}catch(e){problems.push((i+1)+' · '+e.message)}})
  return problems.join(' / ')||'检查通过 · '+draft.length+' 步'
 }
 function commit(copy){
  if(!copy&&copyRequired)throw Error('正式方案已有变化，请另存副本')
  if(!name.value.trim())throw Error('请填写遭遇名')
  if(dirty||!draft.length)capture()
  const p={id:copy||!active?crypto.randomUUID():active,name:name.value.trim(),steps:structuredClone(draft)}
  const prior=plans.find(v=>v.id===active)
  if(!copy&&prior?.route)p.route=prior.route
  if(copy&&plans.some(v=>v.name===p.name))p.name+=' 副本'
  if(plans.some(v=>v.name===p.name&&v.id!==p.id))throw Error('请换一个遭遇名')
  const volume=book.scriptBooks?.find(s=>s.scenes.includes(p.id))
  const next=plans.filter(v=>v.id!==p.id).concat(p).map(v=>{
   if(!volume?.scenes.includes(v.id)||p.name===prior?.name||!v.route?.options)return v
   return {...v,route:{...v.route,options:v.route.options.map(o=>o.to===prior.name?{...o,to:p.name}:o)}}
  })
  const saved=save(next,p.id,copy?active:'')
  if(saved)book=saved
  if(!pendingDraft)clearDraft()
  plans.splice(0,plans.length,...next)
  refresh(p.id);return '已保存 · '+check()
 }
 function refresh(id){
  choose.replaceChildren(new Option('新建遭遇',''))
  plans.forEach(p=>choose.add(new Option(p.name,p.id)))
  load(id);inspect()
 }
 function remap(){
  if(dirty)capture()
  rebind.replaceChildren()
  const actors=[...castOptions(book.packs?.find(p=>p.key===active)),...units]
  const regions=maps.map(([id,label,,type])=>[id,(type==='FOG'?'雾区 · ':'地图 · ')+label])
  const changes=[]
  function group(kind,ids,options){
   for(const id of new Set(ids.filter(Boolean))){
    const linked=draft.filter(s=>kind==='演员'?(s.actor===id||s.cue?.actor===id):s.cue?.front?.map===id)
    const label=options.find(v=>v[0]===id)?.[1]||'已离场 · '+id.slice(-8)
    const target=field(rebind,kind+' · '+label+'（'+linked.length+' 步）',[['','保持原样'],...options.filter(v=>v[0]!==id)],'')
    const profiles=kind==='演员'?[...new Set(linked.filter(s=>s.actor===id&&s.profile).map(s=>s.profile))]:[]
    const bindings=document.createElement('div')
    rebind.append(bindings)
    const picks=new Map()
    target.onchange=()=>{
     bindings.replaceChildren();picks.clear()
     if(!target.value)return
     for(const key of profiles){
      const title=book.profiles?.find(p=>p.key===key)?.phase||'旧档案'
      const choices=(book.profiles||[]).filter(p=>p.id===target.value).map(p=>[p.key,p.phase])
      picks.set(key,field(bindings,'重新指定阶段 · '+title,[['','请选择'],...choices,['@clear','移除阶段联动']],''))
     }
    }
    changes.push({kind,id,target,picks})
   }
  }
  group('演员',draft.flatMap(s=>[s.actor,s.cue?.actor]),actors)
  group('天气',draft.map(s=>s.cue?.front?.map),[...regions,['@screen','改用全屏天气']])
  const songKey=s=>!s.cue||s.cue.stage?'':s.cue.link||String(s.cue.slot)
  const songs=[['-1','无配乐'],...stationCues.map(([name],i)=>[String(i),name]),...external.map(v=>[v.url,'外链 · '+v.title])]
  for(const id of new Set(draft.map(songKey).filter(Boolean))){
   const linked=draft.flatMap((s,i)=>songKey(s)===id?[i+1]:[])
   const label=songs.find(([key])=>key===id)?.[1]||'未绑定音源'
   const target=field(rebind,'配乐 · '+label+'（第 '+linked.join('、')+' 步）',[['','保持原样'],...songs.filter(([key])=>key!==id)],'')
   changes.push({kind:'配乐',id,target,picks:new Map()})
  }
  if(!changes.length)return '当前步骤没有演员、地图或配乐引用'
  rebind.append(button('应用到草稿',()=>{
   if(dirty)return '请先更新步骤，再重新打开批量替换'
   const edits=changes.filter(c=>c.target.value)
   if(!edits.length)return '请先选择替换对象'
   if(edits.some(c=>[...c.picks.values()].some(el=>!el.value)))return '请逐项选择阶段联动，或明确移除'
   const next=structuredClone(draft)
   const actor=id=>edits.find(c=>c.kind==='演员'&&c.id===id)
   for(const s of next){
    const main=actor(s.actor),guest=actor(s.cue?.actor)
    if(main){
     s.actor=main.target.value
     if(s.profile){const key=main.picks.get(s.profile).value;s.profile=key==='@clear'?'':key}
    }
    if(guest)s.cue.actor=guest.target.value
    const song=edits.find(c=>c.kind==='配乐'&&c.id===songKey(s))
    if(song){
     const v=song.target.value
     s.cue.link=v.startsWith('https://')?v:''
     s.cue.slot=s.cue.link?-1:Number(v)
    }
    const sky=s.cue?.front,region=edits.find(c=>c.kind==='天气'&&c.id===sky?.map)
    if(region){
     const id=region.target.value
     sky.screen=id==='@screen';sky.map=sky.screen?'':id
     sky.official=!sky.screen&&(sky.official||maps.find(m=>m[0]===id)?.[3]==='FOG')
    }
   }
   remember();draft=next;edit(index)
   return '已修改草稿，可整批撤销 · '+check()
  }),button('取消替换',()=>{rebind.replaceChildren()}))
  return '仅修改本遭遇步骤，原始场次、舞台和棋子不变。'
 }
 menu.append(button('批量替换',remap),button('保存遭遇',()=>commit(false)),button('另存副本',()=>commit(true)),button('删除遭遇',()=>{
  if(!active)return '请先选择遭遇'
  const id=active
  const volume=book.scriptBooks?.find(s=>s.scenes.includes(id))
  const target=plans.find(p=>p.id===id)
  if(volume){
   const others=plans.filter(p=>p.id!==id&&volume.scenes.includes(p.id))
   if(others.some(p=>p.route?.options?.some(o=>o.to===target.name)))return '本场仍是分支目标，请先修订剧本去向'
   try{checkStoryAssignments(others)}catch(e){return '暂不能删除 · '+e.message}
  }
  confirmAction('删除所选遭遇？已播放的舞台将保留。',()=>{
  if(active!==id)return
  const next=plans.filter(p=>p.id!==active)
  save(next,'');clearDraft();plans.splice(0,plans.length,...next);refresh('');status.textContent='已删除'})
 }))
 area.append(document.createElement('br'),update,button('＋ 下一步',()=>{if(dirty)capture();edit(-1);return '填写下一步后保存'}),button('上移',()=>move(-1)),button('下移',()=>move(1)),
  button('移除步骤',()=>{
   if(index<0)return '请先选择步骤'
   if(dirty)capture()
   remember();draft.splice(index,1);edit(Math.min(index,draft.length-1))
   return '已从草稿移除 · 可撤销'
  }),
  button('检查遭遇',()=>{if(dirty)capture();return check()}))
 load(initial||'')
 if(startIndex>0&&draft[startIndex])edit(startIndex)
 status.textContent='编排只在本机保存。战斗中从右栏选择步骤执行。'
}

// Local inspector view. The room controller validates and executes every command.
const stageBroadcastOps=new Set(['scene','fire','clear','bed','song','pause','stop','embers','beginBattle','beginStory','end','playStep','playGroup','confirmStep','releaseLine','fx','intro'])
// The directory only selects a step. All playback still uses the existing host controls.
function mountCueDesk(bar,picker){
 const q=s=>bar.querySelector(s)
 bar.insertAdjacentHTML('afterbegin',`
  <div class="cueHead">
   <span class="cueMode"></span><span class="cueOrdinal"></span>
   <button type="button" class="cueBrowse" aria-expanded="false" aria-controls="cueDirectory">
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M1 3h2m2 0h10M1 8h2m2 0h10M1 13h2m2 0h10"/></svg>目录
   </button>
  </div>
  <div class="cueTrack" aria-hidden="true"></div>
  <div id="cueDirectory" hidden>
   <input class="cueSearch" type="search" aria-label="查找步骤" placeholder="按名称查找或输入步数">
   <div class="cueMatches"></div>
   <div class="cueHelp" role="status"></div>
  </div>`)
 const mode=q('.cueMode'),ordinal=q('.cueOrdinal'),track=q('.cueTrack'),trail=q('.cueTrail')
 const browse=q('.cueBrowse'),directory=q('#cueDirectory'),find=q('.cueSearch'),list=q('.cueMatches'),hint=q('.cueHelp')
 const title=document.createElement('span'),now=document.createElement('div'),following=document.createElement('div')
 now.className='cueNow';title.setAttribute('aria-hidden','true')
 picker.before(now);now.append(title,picker)
 following.className='cueFollowing';q('.cuePick').after(following)
 let plan,at=-1,context,stamp
 const num=n=>String(n).padStart(2,'0')
 function close(returnFocus=false){
  directory.hidden=true;browse.setAttribute('aria-expanded','false')
  find.value='';stamp=null;list.replaceChildren()
  if(returnFocus)browse.focus()
 }
 function filter(){
  const word=find.value.trim().toLowerCase(),index=/^\d+$/.test(word)?Number(word)-1:null
  const terms=word.split(/\s+/)
  let count=0
  for(const [i,row] of Array.from(list.children).entries()){
   row.hidden=index===null?!terms.every(t=>plan.steps[i].toLowerCase().includes(t)):i!==index
   if(!row.hidden)count++
  }
  hint.textContent=!count?'未找到步骤':plan.rehearsal?'选步后暂停试演':'只切换待播步骤，不会播出'
 }
 function renderDirectory(){
  const key=JSON.stringify(plan.steps)
  if(stamp!==key){
   stamp=key;list.replaceChildren()
   plan.steps.forEach((step,i)=>{
    const row=document.createElement('button'),n=document.createElement('span')
    row.type='button';row.dataset.i=i;n.textContent=num(i+1)
    const prefix=step.match(/^(\d+)\s*·\s*(.+)$/u)
    row.append(n,prefix&&Number(prefix[1])===i+1?prefix[2]:step);row.title=step;list.append(row)
   })
   filter()
  }
  for(const row of list.children)row.setAttribute('aria-current',Number(row.dataset.i)===at?'step':'false')
 }
 browse.onclick=()=>{
  if(!directory.hidden){close(true);return}
  if(!plan||picker.disabled)return
  directory.hidden=false;browse.setAttribute('aria-expanded','true')
  renderDirectory();find.focus()
  list.scrollTop=Math.max(0,(list.children[at]?.offsetTop||0)-32)
 }
 find.oninput=filter
 list.onclick=e=>{
  const row=e.target.closest('button')
  if(!row||picker.disabled||directory.hidden)return
  picker.value=row.dataset.i;close(true);picker.onchange()
 }
 directory.onkeydown=e=>{
  if(e.isComposing)return
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true);return}
  const matches=[...list.querySelectorAll('button:not([hidden])')]
  if(e.target===find&&e.key==='Enter'&&matches.length===1){e.preventDefault();matches[0].click()}
  if(matches.length&&['ArrowUp','ArrowDown'].includes(e.key)){
   e.preventDefault()
   const n=matches.indexOf(e.target)+(e.key==='ArrowUp'?-1:1)
   if(n<0)find.focus();else matches[Math.min(n,matches.length-1)].focus()
  }
 }
 return state=>{
  plan=state?.encounter
  const audition=plan?.rehearsal,preview=plan?.preview
  const newContext=JSON.stringify([plan?.id,state?.workspace,!!audition])
  if((newContext!==context||picker.disabled||state?.review)&&!directory.hidden)close()
  context=newContext
  if(!plan)return
  at=audition?.index??plan.index
  const n=plan.steps.length,done=at>=n,prep=state.workspace==='config'
  const alert=plan.retry||plan.summary?.error
  bar.dataset.cueMode=preview?'preview':done?'done':alert?'warning':prep?'prep':'live'
  mode.textContent=preview?'本机试演':plan.waiting?'等待回应':plan.autoUntil?'对白连播':plan.confirming?'确认播出':done?'已播完':plan.retry?'待补播':alert?'待核对':prep?'编排预览':state.battle?'全桌待播':plan.mode==='story'?'演出待机':'尚未开战'
  ordinal.textContent=num(Math.min(n,at+1))+' / '+num(n)
  track.style.setProperty('--mark',100*(done?1:(at+.5)/n)+'%')
  track.style.setProperty('--tick',100/Math.max(1,Math.min(24,n))+'%')
  browse.disabled=picker.disabled
  if(!directory.hidden)renderDirectory()
  const label=done?'重新选步':plan.steps[at]
  title.textContent=label;now.title=label+' · '+plan.name
  const note=plan.retry?'阶段已同步 · 待补播 '+plan.steps[plan.index]:plan.last?'上次播出 · '+plan.last:plan.name
  const text=preview?preview.replace(/^\d+ \/ \d+\s+/,''):note
  if(trail.textContent!==text)trail.textContent=text
  trail.title=plan.name
  // The rehearsal label includes the stand-in name. Show it only once.
  if(audition){
   if(trail.parentElement!==now)now.prepend(trail)
  }else if(trail.parentElement!==bar)q('.cuePick').before(trail)
  title.hidden=!!audition
  following.hidden=done
  following.textContent=at+1<n?'下一步　'+plan.steps[at+1]:'本步收束'
  following.title=following.textContent
 }
}

function makeBooth(node,send){
 const box=document.createElement('div')
 box.className='booth';box.hidden=true
 node.querySelector('.personal').before(box)
 box.innerHTML=`<div class="boothBar"><b>当前</b><span class="liveName"></span><button data-op="layout">布局</button></div>
 <div class="layoutOpts" hidden><div>骰池 <select class="poolMode"><option value="mini">简报</option><option value="full">完整</option><option value="off">收起</option></select></div><label>执行防连点 <select class="goGuard"><option value="0">关闭</option><option value="300">0.3 秒</option><option value="500">0.5 秒</option><option value="1000">1 秒</option></select></label><div class="choices"></div></div>
 <div class="battleBar boothRow"><strong></strong><button data-op="editEncounter">遭遇编排</button><button data-op="pauseGroup">组后暂停</button><button data-op="skipGroup">快进</button><button class="goCue" data-op="beginStory">开始演出</button><button class="goCue" data-op="beginBattle">开战</button><button data-op="end">结束战斗</button></div>
 <div class="boothRow encounterBar" hidden><div class="cueTrail" aria-live="polite"></div><div class="cuePick"><button class="cueBack" aria-label="上一步">‹</button><select class="encounterSteps" aria-label="遭遇步骤"></select><button class="cueNext" aria-label="下一步">›</button></div><div class="cueMemo" hidden></div><div class="cueBrief"><button type="button" aria-expanded="false" aria-controls="cueBreakdown"></button><div id="cueBreakdown" hidden></div></div><div class="auditionPrefs" hidden><select aria-label="试演每步时长"><option value="1">每步 1 秒</option><option value="3" selected>每步 3 秒</option><option value="6">每步 6 秒</option><option value="10">每步 10 秒</option></select><label><input type="checkbox">待复查时停步</label></div><button data-op="rehearsePlan" hidden>整场试演</button><button data-op="toggleRehearsal" hidden>停在本步</button><button data-op="stopStepPreview" hidden>返回现场</button><button data-op="previewStep">试演</button><button class="goCue" data-op="playStep">执行</button><button data-op="skipRetry" hidden>跳过补播</button></div>
 <div class="onAir" role="status"></div>
 <details open><summary>舞台　/　手动</summary>
 <div class="boothRow"><select class="weather"></select><button data-op="scene">布景</button><button data-op="clear">清景</button></div>
 <div class="boothRow weatherShortcuts"></div>
 <div class="faders"></div>
 <div class="boothRow"><select class="frontType" aria-label="天气类型"></select><select class="frontMap" aria-label="天气范围"></select></div>
 <div class="windBank" hidden></div>
 <div class="boothRow"><select class="actor"></select><button data-op="follow">取选中</button></div>
 <div class="boothRow"><input class="caption" maxlength="44" placeholder="全桌字幕，可留空"><button data-op="intro">登场</button></div>
 <div class="fxKeys"></div>
 <div class="boothRow embersRow"><select class="emberMode" aria-label="Embers 效果"></select><select class="emberTarget" aria-label="特效目标"></select><button data-op="embers" title="以上方人物为起点，需启用 Embers">联动播放</button></div></details>
 <details open><summary>留声机　/　环境声</summary>
 <div class="boothRow"><select class="songs"></select><button data-op="song">播放</button><button data-op="pause">暂停</button><button data-op="stop">停止</button></div>
 <div class="boothRow"><select class="ambience"></select><button data-op="bed">换环境声</button><button data-op="mix">音量 / 曲库</button></div></details>
 <details open><summary>预设　/　场次</summary>
 <div class="boothRow"><select class="slots"></select><button data-op="next">下一场</button><button class="goCue" data-op="fire">开演</button></div>
 <div class="cueInfo"></div><div class="boothRow">另存开场效果<select class="opening"><option value="">无特效</option></select></div><div class="boothRow"><button data-op="store">存为新场次</button><button data-op="edit">编辑场次</button></div></details>
 <details open class="review"><summary>对拼干涉　/　试验</summary><button data-op="arm">下一组复核</button><div class="reviewDice"></div></details>`
 const ruling=outcomeDesk(box,sendOp)
 const q=s=>box.querySelector(s),groups=[...box.querySelectorAll('details:not(.ruling)'),box.querySelector('.ruling')]
 const controls=q('.windBank'),kind=q('.frontType'),region=q('.frontMap')
 for(const v of climateTypes)kind.add(new Option(v==='关闭'?'天气关':v,v))
 for(const v of Object.keys(emberModes))q('.emberMode').add(new Option('Embers · '+v,v))
 const wind={}
 for(const [id,label,max,n] of [['angle','风向',360,95],['wind','风速',100,45],['density','密度',100,55]]){
  const row=document.createElement('label'),r=document.createElement('input'),o=document.createElement('output')
  r.type='range';r.max=max;r.value=n;r.setAttribute('aria-label',label);wind[id]=r
  r.oninput=()=>o.textContent=r.value+(max===360?'°':'%');r.oninput()
  row.append(label,r,o);controls.append(row)
 }
 kind.onchange=()=>controls.hidden=kind.value==='关闭'
 box.front=()=>skyConfig({kind:kind.value,map:region.value==='@screen'?'':region.value,screen:region.value==='@screen',angle:wind.angle.value,wind:wind.wind.value,density:wind.density.value})
 const navigatorPanel=guideBooth(box,groups)
 let view,owner='',layout={},rev='',locked=false
 const go=q('[data-op=playStep]'),guard=q('.goGuard')
 let guardTimer,guardUntil=0
 function paintGo(){
  const plan=view?.encounter,remaining=guardUntil-performance.now()
  const blocked=remaining>0
  go.classList.toggle('guarding',blocked)
  go.disabled=blocked||locked||!plan||!!plan.blocked||!!plan.waiting||!!plan.autoUntil||!!plan.confirming||view.workspace!=='live'||plan.index>=plan.steps.length||!view.battle||!!view.ruling.block
  go.title=blocked?'防连点保护中':!view?.battle?(plan?.mode==='story'?'请先开始演出':'请先开战'):view.ruling.block||'切换至选定步骤'
  clearTimeout(guardTimer)
  if(blocked)guardTimer=setTimeout(paintGo,Math.ceil(remaining))
 }
 guard.onchange=()=>{layout.guard=+guard.value;guardUntil=0;paintGo();prefs()}
 const prefs=()=>{try{localStorage.setItem('wm:booth/'+owner,JSON.stringify(layout))}catch{}}
 function paintLayout(){
 node.dataset.pool=layout.pool||'mini'
 q('.poolMode').value=node.dataset.pool
 for(let [k,sel] of Object.entries({mine:'.personal',inspect:'.inspect',reports:'.reports'})){
 let el=node.querySelector(sel);el.hidden=!(layout[k]??(k!=='mine'))
 if(k==='reports')el.previousElementSibling.querySelector('b').hidden=el.hidden
 }
 groups.forEach((g,i)=>{const required=i===3&&view?.review;g.hidden=!required&&layout['hide'+i]===true;g.open=!!required||!layout['fold'+i]});navigatorPanel.layout()
 }
 function setup(){
 try{layout=JSON.parse(localStorage.getItem('wm:booth/'+owner)||'{}')||{}}catch{layout={}}
 guard.value=String([0,300,500,1000].includes(layout.guard)?layout.guard:500);guardUntil=0
 q('.choices').replaceChildren()
 for(let [k,text] of [['mine','我的能力'],['inspect','选中单位'],['reports','战报'],['hide0','舞台'],['hide1','音乐'],['hide2','预设'],['hide3','干涉'],['hide4','战况']]){
 let wrap=document.createElement('label'),check=document.createElement('input')
 check.type='checkbox';check.checked=k.startsWith('hide')?!layout[k]:layout[k]??(k!=='mine')
 check.onchange=()=>{layout[k]=k.startsWith('hide')?!check.checked:check.checked;paintLayout();prefs()}
 wrap.append(check,text);q('.choices').append(wrap)
 }
 paintLayout()
 }
 groups.forEach((g,i)=>g.ontoggle=()=>{if(!owner||box.classList.contains('onePane'))return;layout['fold'+i]=!g.open;prefs()})
 function mode(value){layout.pool=value;paintLayout();prefs();node.querySelector('.fold').textContent=({full:'骰池 · 完整',mini:'骰池 · 简报',off:'骰池 · 收起'})[value]}
 q('.poolMode').onchange=e=>mode(e.target.value)
 function options(sel,entries){
 let sig=JSON.stringify(entries)
 if(sel._sig===sig)return
 let prev=sel.value;sel.replaceChildren()
 entries.forEach(([id,name])=>sel.add(new Option(name,id)))
 if(entries.some(([id])=>String(id)===prev))sel.value=prev
 sel._sig=sig
 }
 options(q('.weather'),Object.keys(villagePresets).map(v=>[v,v]))
 options(q('.ambience'),soundscapes.map((s,k)=>[k,'环境 · '+s]))
 function faders(layers){sliders.forEach((r,i)=>{r.value=layers[i];r.oninput()})}
 const sliders=['雾','干花','余火','血色'].map(name=>{
 let label=document.createElement('label'),r=document.createElement('input'),n=document.createElement('output')
 r.type='range';r.min=0;r.max=100;r.oninput=()=>n.textContent=r.value
 label.append(name,r,n);q('.faders').append(label);return r
 })
 q('.weather').onchange=()=>faders(villagePresets[q('.weather').value])
 for(const [name,preset,type,angle,speed,density] of [
  ['村口细雨','村口 · 暮霭','雨幕',104,36,44],
  ['祭场花潮','五界分株礼','花潮',308,59,48],
  ['余烬逆风','祭典之后','灰烬',254,42,64]
 ]){
  const button=document.createElement('button');button.textContent=name
  button.title='填入预览，点布景后同步'
  button.onclick=()=>{
   q('.weather').value=preset;q('.weather').onchange()
   kind.value=type;kind.onchange()
   wind.angle.value=angle;wind.wind.value=speed;wind.density.value=density
   for(const r of Object.values(wind))r.oninput()
   kind.dispatchEvent(new Event('input',{bubbles:true}))
  }
  q('.weatherShortcuts').append(button)
 }
 q('.weather').onchange()
 for(let fx of ['雷霆','余音','墨迹','烛火','蝶翼']){
 q('.opening').add(new Option(fx,fx));let b=document.createElement('button');b.textContent=fx;b.dataset.op='fx';b.dataset.fx=fx;q('.fxKeys').append(b)
 }
 const studio=mountStageEditor(box,groups[0],sliders,wind)
 function describe(){
 let p=view?.slots[q('.slots').selectedIndex]
 q('.cueInfo').textContent=p?p.detail:''
 }
 q('.slots').onchange=describe
 function sendOp(op,extra={}){
 if(op==='rehearsePlan')extra={seconds:Number(q('.auditionPrefs select').value),stopFlagged:q('.auditionPrefs input').checked}
 box.dataset.sent=crypto.randomUUID();send({type:'booth',encounter:view?.encounter?.id,cueVersion:view?.encounter?.version,step:q('.encounterSteps').value,request:box.dataset.sent,op,...extra,front:box.front(),mode:q('.emberMode').value,target:q('.emberTarget').value,effect:q('.opening').value,slot:q('.slots').value,actor:q('.actor').value,caption:q('.caption').value,preset:q('.weather').value,layers:box.layers(),song:q('.songs').value,bed:+q('.ambience').value})
 }
 const picker=q('.encounterSteps')
 const paintDesk=mountCueDesk(q('.encounterBar'),picker)
 const transport=document.createElement('div')
 transport.className='storyTransport'
 transport.innerHTML='<div class="storyStatus"></div><button data-op="stopGroup">停下连播</button><button data-op="playGroup">连播本组</button><button data-op="releaseLine">结束等待</button><button data-op="cancelStep">取消</button><button data-op="confirmStep">确认播出</button><button data-op="sendClue">定向投递</button><button data-op="choices">剧情走向</button>'
 q('.cueMemo').after(transport)
 function storyControls(plan){
  const live=view.workspace==='live',active=live&&view.battle
  const busy=!!(plan?.waiting||plan?.autoUntil||plan?.confirming)
  const enabled=!!plan&&active&&!plan.blocked&&!busy&&!view.ruling.block&&!view.ruling.playing
  const one=(op,visible,disabled=false)=>{
   const button=q('[data-op='+op+']')
   button.hidden=!visible;button.disabled=locked||!!disabled
  }
  const text=plan?.waiting?'等回应　'+plan.request:plan?.blocked?'前置未满足　'+plan.blocked:
   plan?.confirming?'核对后才会上屏　'+plan.caption:plan?.autoUntil?'连播中　'+plan.group:
   [plan?.group&&'对白 · '+plan.group,plan?.willHold&&'播出后等待回应',plan?.clue&&'私密 · '+plan.clue].filter(Boolean).join('　')
  q('.storyStatus').textContent=text||''
  one('stopGroup',live&&plan?.autoUntil)
  one('playGroup',active&&!busy&&plan?.group&&!plan?.flagged,!enabled)
  one('releaseLine',live&&plan?.waiting)
  one('sendClue',live&&plan?.clue&&!plan?.autoUntil&&!plan?.blocked&&!plan?.confirming)
  one('choices',live&&plan?.hasChoices&&!busy)
  one('cancelStep',live&&plan?.confirming)
  one('confirmStep',live&&plan?.confirming,!active||plan?.blocked)
  transport.hidden=!text&&!transport.querySelector('button:not([hidden])')
  go.hidden=busy&&live
  q('[data-op=previewStep]').hidden=!!(plan?.rehearsal||busy&&live)
 }
 const pin=document.createElement('button'),pinned=document.createElement('div')
 let savedMemo
 pin.className='cuePin';pinned.className='cuePinned';pinned.hidden=pin.hidden=true
 q('.cueMemo').after(pin,pinned)
 function paintPin(plan){
  if(!plan||savedMemo?.id!==plan.id)savedMemo=null
  pin.hidden=!savedMemo&&!plan?.memo
  pin.textContent=savedMemo?'取消固定':'固定提词'
  pin.setAttribute('aria-pressed',String(!!savedMemo))
  pinned.hidden=!savedMemo||savedMemo.memo===plan?.memo
  pinned.textContent=pinned.hidden?'':'已固定 · '+savedMemo.title+'\n'+savedMemo.memo
 }
 pin.onclick=()=>{
  const p=view?.encounter
  if(!p)return
  savedMemo=savedMemo?null:{id:p.id,title:p.steps[p.rehearsal?.index??p.index],memo:p.memo}
  paintPin(p)
 }
 const copy=document.createElement('div')
 copy.className='auditionCopy';q('.cueMemo').before(copy)
 const clock=document.createElement('small')
 clock.className='auditionClock';clock.setAttribute('role','timer')
 q('.cuePick').after(clock)
 let tick
 function updateClock(until){
  clearTimeout(tick)
  clock.hidden=!until
  if(!until)return
  const left=Math.max(0,until-Date.now())
  clock.textContent='本步剩余 '+Math.ceil(left/1000)+' 秒'
  if(left)tick=setTimeout(()=>updateClock(until),(left-1)%1000+1)
 }
 window.addEventListener('pagehide',()=>clearTimeout(tick),{once:true})
 picker.onchange=()=>sendOp(view.encounter.rehearsal?'seekRehearsal':'pickStep')
 function seek(delta){
  const i=(view.encounter.rehearsal?.index??view.encounter.index)+delta
  if(!locked&&i>=0&&i<view.encounter.steps.length){picker.value=String(i);picker.onchange()}
 }
 const brief=q('.cueBrief button'),breakdown=q('#cueBreakdown')
 brief.onclick=()=>{
  breakdown.hidden=!breakdown.hidden
  brief.setAttribute('aria-expanded',String(!breakdown.hidden))
 }
 q('.cueBack').onclick=()=>seek(-1)
 q('.cueNext').onclick=()=>seek(1)
 box.onclick=e=>{
 let b=e.target.closest('button[data-op]');if(!b||!view)return
 let op=b.dataset.op
 if(b.closest('.ruling'))return ruling.act(op)
 if(['intro','fx'].includes(op)&&(view.workspace==='config'||q('.castMode').value==='test'))op='previewCast'
 if(op==='layout'){q('.layoutOpts').hidden=!q('.layoutOpts').hidden;return}
 if(op==='follow')return studio.take()
 if(['store','scene','previewStage'].includes(op)&&!studio.valid())return
 if(op==='next'){let s=q('.slots');s.selectedIndex=(s.selectedIndex+1)%s.length;describe();return}
 if(locked&&!['arm','break','confirm','undo'].includes(op)){q('.onAir').textContent='上一条演出尚未完成，请稍候重试';return}
 if(op==='playStep'){
  if(performance.now()<guardUntil)return
  guardUntil=performance.now()+Number(guard.value)
  paintGo()
 }
 sendOp(op,{fx:b.dataset.fx,value:b.dataset.value,die:b.dataset.die,nonce:view.review?.nonce})
 }
 function apply(data){
 node.dataset.workspace=data.host?data.booth?.workspace||'':''
 box.hidden=!data.host
 if(!data.host){
 paintDesk(null);updateClock(0);paintPin(null)
 q('.cueMemo').textContent=q('.storyStatus').textContent=breakdown.textContent=copy.textContent=''
 if(owner){view=null;node.querySelector('.fold').textContent='收起骰盘';owner='';delete node.dataset.pool;for(let s of ['.personal','.inspect','.reports'])node.querySelector(s).hidden=false;node.querySelector('.reports').previousElementSibling.querySelector('b').hidden=false}
 return
 }
 if(!data.booth)return
 view=data.booth
 if(owner!==(data.prefix||'dm')){owner=data.prefix||'dm';setup();mode(layout.pool||'mini')}
 locked=view.busy;for(let btn of box.querySelectorAll('button[data-op]'))btn.disabled=locked&&!['layout','next','follow','arm','break','confirm','undo'].includes(btn.dataset.op);box.dataset.reply=view.reply||''
 groups[3].hidden=!view.review&&layout.hide3===true
 ruling.update(view.ruling,data.prefix);navigatorPanel.update(view)
 q('.onAir').textContent=view.message||''
 const plan=view.encounter,steps=q('.encounterSteps')
 q('.encounterBar').hidden=!plan
 const memo=q('.cueMemo')
 paintPin(plan)
 memo.hidden=!plan?.memo&&!plan?.flagged
 memo.textContent=[plan?.flagged?'⚑ 待复查':'',plan?.memo?'私密提词 · '+plan.memo:''].filter(Boolean).join('\n')
 const summary=plan?.summary
 q('.cueBrief').hidden=!summary
 brief.textContent=summary?.error?'待修复 · '+summary.error:'核对 · '+(summary?.title||'')
 brief.classList.toggle('cueError',!!summary?.error)
 brief.title=summary?.error||summary?.text||''
 breakdown.textContent=summary?.error?'请从左栏「开场检查」定位问题。未投放的本批怪物可先用占位名试演。':summary?.text||''
 const audition=plan?.rehearsal,index=audition?.index??plan?.index
 const frozen=locked||(!audition&&!!(plan?.retry||plan?.waiting||plan?.autoUntil||plan?.confirming))
 q('[data-op=toggleRehearsal]').hidden=!audition
 updateClock(audition?.until||plan?.autoUntil)
 copy.hidden=!audition?.caption
 copy.textContent=audition?.caption?'公开字幕预览 · '+audition.caption:''
 q('[data-op=toggleRehearsal]').textContent=audition?.manual?(index===plan.steps.length-1?'结束试演':'推进下一步'):audition?.paused?'继续试演':'停在本步'
 q('[data-op=previewStep]').hidden=!!audition
 steps.setAttribute('aria-label',audition?'试演步骤':'遭遇步骤')
 const done=!plan||index>=plan.steps.length
 const entries=(plan?.steps||[]).map((label,i)=>[String(i),(i+1)+' / '+plan.steps.length+'　'+label])
 if(done)entries.push(['','已播完 · 可重新选步'])
 options(steps,entries)
 steps.value=done?'':String(index);steps.disabled=frozen
 q('.cueBack').disabled=frozen||!index
 q('.cueNext').disabled=frozen||done||index+1>=plan.steps.length
 paintDesk(view)
 storyControls(plan)
 q('[data-op=playStep]').textContent=plan?.retry?'仅补播演出':plan?.flagged?'复核后播出':'执行'
 q('[data-op=skipRetry]').hidden=!plan?.retry||view.workspace!=='live'
 q('[data-op=stopStepPreview]').hidden=!plan?.preview
 q('.auditionPrefs').hidden=q('[data-op=rehearsePlan]').hidden=view.workspace!=='config'||!!plan?.preview
 q('[data-op=rehearsePlan]').disabled=locked||view.ruling.playing
 paintGo()
 q('.encounterBar').setAttribute('aria-label',plan?.name||'遭遇步骤')
 q('[data-op=previewStep]').disabled=locked||done||view.ruling.playing
 q('[data-op=editEncounter]').disabled=locked||view.ruling.playing
 const story=view.story||!view.battle&&plan?.mode==='story'
 q('.liveName').textContent=view.battle?view.label:story?'演出待机':'备战'
 q('.battleBar strong').textContent=view.workspace==='config'?'备场 · 舞台仅本机试演':view.story?'叙事中':view.battle?'战斗中 · 换轮保留舞台':story?'叙事':'备战 · 仅本机试演'
 q('[data-op=beginStory]').hidden=view.story||view.battle&&plan?.mode!=='story'||view.workspace!=='live'
 q('[data-op=beginStory]').textContent=view.battle?'回到叙事':'开始演出'
 q('[data-op=beginBattle]').hidden=view.battle&&!view.story
 q('[data-op=beginBattle]').textContent=view.story?'进入交锋':'开战'
 for(const op of ['beginBattle','beginStory'])q('[data-op='+op+']').disabled=locked||view.ruling.playing||!!plan?.waiting
 q('[data-op=end]').textContent=view.story?'结束演出':'结束战斗'
 q('[data-op=end]').hidden=!view.battle
 q('[data-op=end]').disabled=locked||view.ruling.playing
 q('[data-op=pauseGroup]').hidden=q('[data-op=skipGroup]').hidden=!view.ruling.playing
 q('[data-op=pauseGroup]').textContent=view.pausedGroup?'继续交锋':view.hold?'取消暂停':'组后暂停'
 q('[data-op=skipGroup]').disabled=locked||view.pausedGroup
 for(const op of ['scene','fire','clear','bed','song','pause','embers']){
  const control=q('[data-op='+op+']')
  const held=plan?.waiting&&['scene','fire','clear','bed','embers'].includes(op)
  control.disabled=locked||!view.battle||!!held
  control.title=held?'请先结束等待':view.battle?'':'开始演出或开战后可用'
 }
 q('[data-op=pause]').textContent=view.paused?'继续':'暂停'
 options(region,[...(view.maps||[]).map(([id,name,,layer])=>[id,(layer==='FOG'?'雾区 · ':'地图 · ')+name]),['@screen','画面 · 全屏']])
 q('.embersRow').hidden=!view.native
 options(q('.emberTarget'),[['','选择目标'],...data.choices.map(([id,name])=>[id,name])])
 options(q('.actor'),[['','无指定人物'],...data.choices.map(([id,name])=>[id,name])])
 const cast=q('.castMode')
 if(view.workspace==='config'){
  if(!cast.disabled)cast.dataset.beforePrep=cast.value
  cast.value='test';cast.disabled=true
  for(const el of box.querySelectorAll('button[data-op]')){
   if(stageBroadcastOps.has(el.dataset.op)&&!['intro','fx'].includes(el.dataset.op)){
    el.disabled=true;el.title='切换到表现层后发送到全桌';el.dataset.prepLock='1'
   }
  }
 }else{
  if(cast.disabled){cast.disabled=false;cast.value=cast.dataset.beforePrep||'live'}
  for(const el of box.querySelectorAll('[data-prep-lock]')){
   delete el.dataset.prepLock
   if(el.title==='切换到表现层后发送到全桌')el.removeAttribute('title')
  }
 }
 studio.update(view,owner)
 options(q('.songs'),view.songs)
 let appended=q('.slots').length>0&&q('.slots').length<view.slots.length
 options(q('.slots'),view.slots.map((v,i)=>[v.key,(i+1)+'　'+v.name]))
 if(appended)q('.slots').selectedIndex=view.slots.length-1
 describe()
 q('[data-op=arm]').textContent=view.arm?'已预约 · 点击取消':'下一组复核'
 q('[data-op=arm]').classList.toggle('goCue',view.arm)
 let snap=JSON.stringify(view.review)
 if(snap!==rev){
 rev=snap;let el=q('.reviewDice'),d=view.review;el.replaceChildren()
 if(!d)return
 if(d.reason){const hint=document.createElement('b');hint.textContent='公布前暂停 · '+d.reason;el.append(hint)}
 let g=q('.review');g.open=true;g.hidden=false;requestAnimationFrame(()=>g.scrollIntoView({block:'nearest'}))
 for(let [i,pool] of d.pools.entries()){
 let row=document.createElement('div');row.className='boothRow reviewSide'
 const label=document.createElement('span');label.textContent=(i?'乙 · ':'甲 · ')+d.names[i];label.title=label.textContent;row.append(label)
 pool.forEach((n,j)=>{let b=document.createElement('button');b.className='checkDie';b.dataset.op='break';b.disabled=d.step!==0;b.dataset.die=i*3+j;b.textContent=(d.locked.includes(i*3+j)?'◆':'')+n;b.setAttribute('aria-label',d.names[i]+' 第'+(j+1)+'骰 '+n+' 点'+(d.broken[i]===j?' 已破坏':'')+(d.locked.includes(i*3+j)?' 已锁定':''));b.classList.toggle('broken',d.broken[i]===j);row.append(b)})
 el.append(row)
 }
 interventionUI(el,d);let tip=document.createElement('small');tip.textContent='选操作或点数后点骰。追加骰参与取高，每方一颗。中断保留目标。'
 el.append(tip)
 for(let [op,label] of [['undo','恢复原骰'],['confirm','确认结算']]){let b=document.createElement('button');b.textContent=label;b.dataset.op=op;el.append(b)}
 }
 }
 return {apply,cycle(){if(!view||box.hidden)return false;mode(({full:'mini',mini:'off',off:'full'})[layout.pool||'mini']);return true}}
}
function arbiterPreview(d){
 let pools=d.pools.map(p=>p.slice()),broken=d.broken.slice()
 let changes=[]
 for(let i of [0,1]){
 let name=i?'乙':'甲',extra=d.extra[i]
 if(d.pools[i].join()!==d.original[i].join())changes.push(name+'原骰 '+d.original[i].join(' ')+' → '+d.pools[i].join(' '))
 if(d.mods[i]!==d.base[i])changes.push(name+'加值 '+d.base[i]+' → '+d.mods[i])
 if(broken[i]>=0)changes.push(name+'破坏 '+pools[i][broken[i]])
 if(extra){
 let k=broken[i]>=0?broken[i]:pools[i].indexOf(Math.min(...pools[i]))
 let use=broken[i]>=0||extra>pools[i][k]
 changes.push(name+'追加 '+extra+(use?' 替换第'+(k+1)+'骰':' 未取用'))
 if(use){pools[i][k]=extra;broken[i]=-1}
 }
 }
 let r=reviewedRoll(pools,d.mods,broken,d.override)
 if(d.override!=null)changes.push('主持人裁定 '+['平局','甲胜','乙胜'][d.override+1])
 r.audit=changes.length?'【'+changes.join('，')+'】':''
 return r
}
// Only a one-way action without an explicit GM ruling bypasses the comparison.
function directWinner(dir,override){
 return override==null&&(dir==='a'||dir==='b')?(dir==='a'?0:1):null
}
function decisionText(d,r){
 const direct=directWinner(d.dir,r.override)
 if(direct!=null)return '单向命中 · '+(direct?'乙 → 甲':'甲 → 乙')
 if(r.override!=null)return '主持人裁定 · '+['平局','甲胜','乙胜'][r.override+1]
 return r.win<0?'同点 · 确认后自动重掷':['甲胜','乙胜'][r.win]
}
function interventionUI(el,d){
 function action(label,op,value){
 let b=document.createElement('button');b.dataset.op=op;b.dataset.value=value;b.textContent=label;el.append(b);return b
 }
 let r=arbiterPreview(d)
 let info=document.createElement('div');info.className='rollRead'
 info.setAttribute('role','status')
 info.textContent=['原骰复核','取骰与加值','胜负裁定'][d.step]+'　'+r.tot.join(' ∶ ')+'\n'+decisionText(d,r)+(r.audit?'\n'+r.audit:'')
 el.append(info)
 if(d.step===0)for(let [op,label] of [['break','破坏'],['roll','重掷'],['lock','锁定'],...Array.from({length:6},(_,i)=>[String(i+1),String(i+1)])]){
 action(label,'mode',op).classList.toggle('goCue',d.mode===op)
 }
 if(d.step===1)for(let i of [0,1]){
 let line=document.createElement('span');line.textContent=(i?'乙':'甲')+' 加值 '+d.mods[i];el.append(line)
 action('−','delta',i*2);action('+','delta',i*2+1);action(d.extra[i]?'撤追加 '+d.extra[i]:'追加 D6','extra',i)
 }
 if(d.step===2)for(let [i,t] of ['按点数','平局','甲胜','乙胜'].entries())action(i===0&&directWinner(d.dir,null)!=null?'按行动':t,'override',i-2).setAttribute('aria-pressed',String((d.override??-2)===i-2))
 action(['取骰与加值 →','胜负裁定 →','返回原骰'][d.step],'step',0);action('中断本组','interrupt',0)
}

function reviewedRoll(pools,mods,broken=[-1,-1],override=null){
 let e=resolve({ids:[0,3],pools,mods})
 if(!Array.isArray(broken)||broken.length!==2||broken.some(k=>!Number.isInteger(k)||k< -1||k>2))throw Error('破坏标记无效')
 e.broken=broken.slice()
 for(let i of [0,1]){
 e.keep[i]=e.keep[i].filter(j=>j!==broken[i])
 if(e.keep[i].length<2)e.keep[i]=[0,1,2].filter(j=>j!==broken[i]).sort((a,b)=>pools[i][b]-pools[i][a])
 e.tot[i]=mods[i]+e.keep[i].reduce((sum,k)=>sum+pools[i][k],0)
 }
 e.override=[-1,0,1].includes(override)?override:null
 e.win=e.tot[0]===e.tot[1]?-1:+(e.tot[0]<e.tot[1])
 if(e.override!=null)e.win=e.override
 return e
}

const dockToken=new URLSearchParams(location.search).get('wmDock')
function makeInspector(node,send){
 node.className='inspector wj-popover'
 node.innerHTML=`<div class="dockTitle wj-head wj-double-rule"><b class="wj-title">乘客随身簿</b><button class="fold">收起骰盘</button></div>
 <section class="personal"><div class="dockTitle"><b>我的能力</b><select aria-label="我的角色"></select><button class="editMe">编辑</button></div><pre></pre></section>
 <section class="inspect"><div class="dockTitle"><b>选中单位</b><strong></strong></div><pre></pre></section>
 <div class="rollbox"><div class="dockTitle"><b>交锋记录</b><span></span></div><div class="felt"><canvas width="900" height="920"></canvas></div></div>
 <div class="dockTitle wj-report-head wj-double-rule"><b>本轮战报 <span class="wj-meta wj-report-round"></span></b><button class="closeDock">合并面板</button></div><div class="reports wj-scroll-body"></div>`
 const get=s=>node.querySelector(s),sel=get('select'),surface=get('canvas'),paper=surface.getContext('2d'),strip=document.createElement('canvas')
 strip.width=1800;strip.height=460
 const desk=makeBooth(node,send)
 const filter=document.createElement('button')
 filter.textContent='与我有关';filter.hidden=true
 get('.reports').previousElementSibling.append(filter)
 let onlyMine=false,current=null
 function logs(){
  if(!current)return
  const chosen=sel.value
  filter.hidden=current.host||!current.involved||!chosen||chosen==='self'
  const mine=onlyMine&&!filter.hidden
  filter.textContent=mine?'全部交锋':'与我有关'
  const rows=current.log.filter((_,i)=>!mine||current.involved[i]?.includes(chosen))
  const log=JSON.stringify([mine,rows])
  if(stored===log)return
  stored=log;get('.reports').replaceChildren()
  for(const s of rows.slice().reverse()){
   get('.reports').append(clashReportRow(typeof s==='string'?{summary:s}:s))
  }
  if(!rows.length)get('.reports').textContent=mine?'本轮尚无你的交锋':'结算后在这里查看双方原骰、加值和胜负'
 }
 filter.onclick=()=>{onlyMine=!onlyMine;logs()}
 let choices=[],prefix='',selected='',snapshot='',rid='',turn=0,stored=''
 function personal(){
 let memo=''
 try{if(prefix)memo=localStorage.getItem(prefix+sel.value)||''}catch{}
 let shared=choices.find(x=>x[0]===sel.value)?.[2]
 get('.personal pre').textContent=[shared,memo&&shared?'我的记录 · '+memo:memo].filter(Boolean).join('\n')||'暂无记录 · 选定自己的角色后编辑，仅保存在本机'
 }
 sel.onchange=()=>{try{if(prefix)localStorage.setItem(prefix+'@mine',sel.value)}catch{};personal();logs();send({type:'role',id:sel.value})}
 get('.editMe').onclick=()=>send({type:'edit',id:sel.value})
 get('.closeDock').onclick=()=>send({type:'close'})
 get('.fold').onclick=()=>{if(desk.cycle())return;get('.rollbox').hidden=!get('.rollbox').hidden;get('.fold').textContent=get('.rollbox').hidden?'展开骰盘':'收起骰盘'}
 function drawRoll(event){
 const serial=++turn
 function tick(){
 if(serial!==turn)return
 let age=Math.max(0,Date.now()-event.start)
 paintTray(strip.getContext('2d'),event,age)
 paper.clearRect(0,0,900,920)
 for(let i=0;i<2;i++){
 paper.drawImage(strip,i?936:0,0,864,460,18,i*460,864,460)
 }
 paper.fillStyle='#987445';paper.fillRect(20,459,860,2)
 if(age<2200)requestAnimationFrame(tick)
 }
 tick()
 }
 return data=>{
 node.dataset.skin=data.skin||0;desk.apply(data)
 get('.dockTitle b').textContent=data.host?({config:'主持人·备场',log:'主持人·记录'}[data.booth?.workspace]||'主持人·演出席'):'乘客·随身簿';choices=data.choices;prefix=data.prefix
 let mark=JSON.stringify([data.choices,prefix,data.mine])
 let pick=sel.value
 try{pick=prefix&&localStorage.getItem(prefix+'@mine')||pick}catch{}
 if(mark!==snapshot||pick!==sel.value&&[...sel.options].some(o=>o.value===pick)){
 snapshot=mark
 try{selected=prefix&&localStorage.getItem(prefix+'@mine')}catch{}
 sel.replaceChildren(new Option('个人记录','self'))
 for(let [id,name] of data.choices)sel.add(new Option(name,id))
 if(data.choices.some(([id])=>id===selected))sel.value=selected
 else if(data.mine)sel.value=data.mine
 }
 personal()
 get('.inspect strong').textContent=data.name||'未选中'
 get('.inspect pre').textContent=data.detail||'点左侧头像，或在原地图上选择一个棋子'
 get('.wj-report-round').textContent=data.round?'第 '+data.round+' 轮':''
 current=data;logs()
 get('.rollbox span').textContent=data.match||(node.dataset.pool==='mini'&&data.log.at(-1)?.summary)||'等待拼点'
 if(data.roll&&rid!==data.roll.key){if(!data.host)get('.rollbox').hidden=false;rid=data.roll.key;drawRoll(data.roll)}
 if(!data.host&&!data.roll)get('.rollbox').hidden=true
 if(!data.roll){turn++;rid='';paper.clearRect(0,0,900,920);paper.fillStyle='#c9ab84';paper.font='36px serif';paper.textAlign='center';paper.fillText('投骰后显示双方骰池',450,460)}
 }
}
function rightWindow(){
 document.querySelector('main').hidden=true
 document.body.classList.add('dockOnly')
 let el=document.createElement('aside');document.body.append(el)
 let bc=new BroadcastChannel('wm-table-'+dockToken)
 panelRail(el,'right',move=>bc.postMessage({type:'move',move}))
 let receive=makeInspector(el,x=>bc.postMessage(x))
 bc.onmessage=({data})=>{if(data.type==='view')receive(data)}
 bc.postMessage({type:'ready'})
 window.addEventListener('pagehide',()=>bc.postMessage({type:'bye',generation:Number(new URLSearchParams(location.search).get('gen'))}))
}
function splitView(obr,root,edit,command){
 let token=crypto.randomUUID(),bc=typeof BroadcastChannel==='function'?new BroadcastChannel('wm-table-'+token):null
 const id='cn.westmarch.tray.'+token
 let size={width:480,rightWidth:480,height:680},leftPanel,offset={x:0,y:0},generation=0
 let opened=false,connected=false,view=null,active=true,roll=null,auto=true
 let inline=document.createElement('aside');root.append(inline)
 let button=document.createElement('button');button.textContent='双侧';root.querySelector('.bar').append(button)
 let viewing=false,restoreRight=false,restoreTimer,previousCast=false,closing=Promise.resolve()
 function exitWatch(){
  clearTimeout(restoreTimer)
  if(!viewing)return
  viewing=false;root.classList.remove('watchClash');leftPanel.fit()
  const reopen=restoreRight;restoreRight=false
  if(reopen)closing.then(()=>{if(active&&auto&&!viewing&&!opened)return switchMode(true)})
 }
 function followCast(data){
  const cast=!!data.watching&&!data.host
  if(previousCast===cast)return
  previousCast=cast
  clearTimeout(restoreTimer)
  if(!cast){if(viewing)restoreTimer=setTimeout(exitWatch,240);return}
  if(viewing||!leftPanel||!active||leftPanel.floating()||root.querySelector('#sheet').open)return
  viewing=true;root.classList.add('watchClash');leftPanel.fit()
  restoreRight=opened
  if(opened){
   generation++;opened=connected=false
   closing=obr.popover.close(id).catch(()=>{restoreRight=false;opened=connected=true;sync()})
  }
 }
 root.addEventListener('leaveWatch',exitWatch)
 function onmsg(data){
 if(data.type==='role'&&active)return command({op:'localRole',id:data.id})
 if(data.type==='booth'&&active)return command(data)
 if(data.type==='move'){
 let m=data.move
 if(Number.isFinite(m.zoom)){scalePane('right',m.zoom);if(m.home){offset={x:0,y:0};return relocate()}return fitRight()}
 if(Number.isFinite(m.resize)){if(resizePane('right',m.resize))fitRight();return}
 offset=m.home?{x:0,y:0}:{x:offset.x+m.dx,y:offset.y+m.dy}
 relocate();return
 }
 if(data.type==='ready'){connected=true;sync()}
 if(data.type==='bye'&&data.generation===generation){opened=connected=false;sync();leftPanel?.restore()}
 if(data.type==='close')switchMode(false)
 if(data.type==='edit'&&active)edit(data.id)
 }
 if(bc)bc.onmessage=({data})=>onmsg(data)
 let receive=makeInspector(inline,onmsg)
 function sync(){
 let split=active&&connected&&opened
 root.classList.toggle('split',split)
 inline.hidden=split
 button.textContent=split?'合并':'双侧'
 if(!view)return
 let payload={...view,type:'view',roll}
 if(split)bc.postMessage(payload)
 else receive(payload)
 }
 async function switchMode(on){
 if(!obr)return
 auto=on
 if(!on){
 await leftPanel?.restore()
 if(opened)await obr.popover.close(id).catch(()=>{})
 opened=connected=false;sync();return
 }
 try{
 let [w,h]=await Promise.all([obr.viewport.getWidth(),obr.viewport.getHeight()])
 if(!Number.isFinite(w)||!Number.isFinite(h)||!active)return
 let height=Math.min(1140,Math.max(380,h-124))
 const base=roomPaneSizes(w)
 size={...base,base,height,baseHeight:height,w,h}
 for(const side of ['left','right'])scalePane(side,Number(roomPreference('wm/panel/zoom/'+side,100))||100)
 await leftPanel.fit()
 if(w<=roomSplitBreakpoint&&opened){
  generation++;opened=connected=false
  await obr.popover.close(id).catch(()=>{})
  await leftPanel.restore()
 }
 if(!bc||w<=roomSplitBreakpoint||opened||!active){sync();return}
 await place()
 }catch(e){opened=connected=false;sync();button.title='无法打开右栏，点击重试'}
 }
 function scalePane(side,percent){
  if(!size.base)return
  const left=side==='left',key=left?'width':'rightWidth'
  const ratio=Math.max(.75,Math.min(1.25,percent/100))
  size[side+'Ratio']=ratio
  const limit=size.w>roomSplitBreakpoint?size.w-roomMapClearance-(left?size.rightWidth:size.width):size.w-24
  size[key]=Math.max(roomMinPane,Math.min(limit,Math.round(size.base[key]*ratio)))
  size[left?'height':'rightHeight']=Math.min(size.h-76,Math.round(size.baseHeight*ratio))
 }
 function resizePane(side,delta){
  if(!size.w)return false
  const split=size.w>roomSplitBreakpoint
  if(side==='right'&&!opened)return false
  const key=side==='left'?'width':'rightWidth'
  const opposite=side==='left'?size.rightWidth:size.width
  const max=split?size.w-roomMapClearance-opposite:size.w-24
  const ratio=size[side+'Ratio']
  const width=Math.max(roomMinPane,Math.round(Math.min(roomMaxPane*ratio,max,Math.max(roomMinPane*ratio,size[key]+delta))))
  if(width===size[key])return false
  size[key]=width
  size.base[key]=Math.round(size[key]/ratio)
  saveRoomPreference(roomPaneKey(side),size.base[key])
  return true
 }
 async function place(){
 let {rightWidth:width,rightHeight:height,w,h}=size
 let top=Math.max(12,Math.min(h-245,62+offset.y)),right=Math.max(width+12,Math.min(w-12,w-70+offset.x))
 offset={x:right-w+70,y:top-62}
 opened=true
 let rev=++generation
 await obr.popover.open({id,url:'/index.html?wmDock='+token+'&gen='+rev,width,height:Math.min(height,h-top-12),anchorReference:'POSITION',anchorPosition:{left:right,top},transformOrigin:{horizontal:'RIGHT',vertical:'TOP'},disableClickAway:true})
 sync()
 setTimeout(()=>{if(rev===generation&&opened&&!connected){obr.popover.close(id).catch(()=>{});opened=false;sync();leftPanel.restore()}},4000)
 }
 async function fitRight(){
 if(!opened||!active)return
 const {w,h,rightWidth,rightHeight}=size,rev=generation
 if(w-70+offset.x-rightWidth<12)return relocate()
 try{
  await Promise.all([obr.popover.setWidth(id,rightWidth),obr.popover.setHeight(id,Math.min(rightHeight,h-74-offset.y))])
 }catch{if(rev===generation&&opened&&active)await relocate()}
 }
 async function relocate(){
 generation++;connected=false
 await obr.popover.close(id).catch(()=>{})
 try{await place()}catch{opened=false;sync();leftPanel.restore()}
 }
 button.onclick=()=>switchMode(!opened)
 if(!obr){
 button.hidden=true;root.classList.add('solo');inline.querySelector('.closeDock').hidden=true
 root.querySelector('.bar').append(roomAppearanceControls())
 }
 else{
 root.classList.add('dockLeft');leftPanel=floatingController(obr,root,()=>size,delta=>resizePane('left',delta),n=>scalePane('left',n))
 const adjust=()=>{active=!root.hidden;document.body.classList.toggle('panelBody',active);sync()
 if(!active){exitWatch();let restore=auto;switchMode(false);auto=restore;obr.action.setWidth(1050).catch(()=>{});obr.action.setHeight(680).catch(()=>{})}
 else switchMode(true)}
 new MutationObserver(adjust).observe(root,{attributes:true,attributeFilter:['hidden']})
 if(obr.action.onOpenChange)obr.action.onOpenChange(v=>{if(!v){restoreRight=false;exitWatch();let restore=auto;switchMode(false);auto=restore}else if(!root.hidden&&auto)switchMode(true)})
 window.addEventListener('pagehide',()=>{if(opened)obr.popover.close(id).catch(()=>{})})
 switchMode(true)
 }
 return {set(data){view=data;followCast(data);sync()},roll(e,elapsed=0){roll=e?{direct:e.direct,broken:e.broken,labels:e.labels,ids:e.ids,mods:e.mods,pools:e.pools,keep:e.keep,tot:e.tot,win:e.win,key:crypto.randomUUID(),start:Date.now()-elapsed}:null;sync()}}
}

function bindSkillDrag(zone,origin,send){
 bindDrag(zone,'.ritual','.unit',(a,b)=>send([{...a.dataset},b.dataset.id]),(a,e)=>{
 if(e.clientX>=0&&e.clientX<innerWidth&&e.clientY>=0&&e.clientY<innerHeight)return
 send([{...a.dataset},'',{x:origin.x+e.clientX,y:origin.y+e.clientY}])
 })
}
function bindDrag(zone,selector,target,onDrop,outside){
 let drag=null,over=null,frame=0,block=false
 function hit(){
 if(!drag?.ghost)return
 let n=document.elementFromPoint(drag.x,drag.y)?.closest(target)
 if(n&&!zone.contains(n))n=null
 if(n!==over){over?.classList.remove('drop');n?.classList.add('drop');over=n;if(n?.dataset.id&&drag.from.dataset.id)zone.closest('#squad')?.dispatchEvent(new CustomEvent('hoverdrop',{detail:[drag.from.dataset.id,n.dataset.id]}))}
 let box=n?.closest('.camp,.roster')||n
 if(box){let r=box.getBoundingClientRect(),delta=drag.y<r.top+24?-7:drag.y>r.bottom-24?7:0
 if(delta)box.scrollTop+=delta}
 frame=requestAnimationFrame(hit)
 }
 function stop(e,commit){
 if(!drag||e&&e.pointerId!==drag.pointer)return
 let from=drag.from,to=commit?document.elementFromPoint(e.clientX,e.clientY)?.closest(target):over,dragged=!!drag.ghost
 if(drag.ghost){block=true;setTimeout(()=>block=false,60);drag.ghost.remove();drag.pen?.remove()}
 drag=null;cancelAnimationFrame(frame);over?.classList.remove('drop');over=null
 if(commit&&dragged&&to&&from!==to)onDrop(from,to)
 else if(commit&&dragged&&!to)outside?.(from,e)
 }
 zone.addEventListener('click',e=>{if(block){e.preventDefault();e.stopImmediatePropagation()}},true)
 zone.addEventListener('dragstart',e=>{if(e.target.closest(selector))e.preventDefault()})
 zone.addEventListener('pointerdown',e=>{
 let from=e.target.closest(selector)
 if(!from||e.button!==0||drag)return
 drag={from,pointer:e.pointerId,x0:e.clientX,y0:e.clientY}
 })
 zone.addEventListener('pointermove',e=>{
 if(!drag||drag.pointer!==e.pointerId)return
 drag.x=e.clientX;drag.y=e.clientY
 if(!drag.ghost&&Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)>6){
 if(e.isTrusted)zone.setPointerCapture(e.pointerId)
 let pen=document.createElementNS('http://www.w3.org/2000/svg','svg')
 pen.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9998;filter:drop-shadow(1px 1px 1px black)'
 pen.innerHTML='<path fill="none" stroke="#ffce72" stroke-width="2.4" stroke-linecap="round"/><path fill="#ffce72"/>'
 zone.append(pen);drag.pen=pen
 let ghost=document.createElement('div');ghost.className='carry'
 ghost.textContent=drag.from.dataset.caption||drag.from.innerText.split('\n')[0]
 zone.append(ghost);drag.ghost=ghost
 }
 if(drag.ghost){
 let {x0:a,y0:b,x,y,pen}=drag,dx=x-a,dy=y-b,r=Math.hypot(dx,dy)||1
 let k=Math.min(36,r*.19),p=(a+x)/2-dy*k/r,q=(b+y)/2+dx*k/r
 pen.firstChild.setAttribute('d', 'M'+a+' '+b+' Q'+p+' '+q+' '+x+' '+y+' M'+(a+2)+' '+b+' Q'+(p+4)+' '+(q+1)+' '+x+' '+y)
 pen.lastChild.setAttribute('d','M0 0 L-21 -7 L-13 0 L-17 6 Z')
 pen.lastChild.setAttribute('transform','translate('+x+' '+y+') rotate('+Math.atan2(y-q,x-p)*180/Math.PI+')')
 drag.ghost.style.transform='translate('+(drag.x+12)+'px,'+(drag.y+10)+'px)';cancelAnimationFrame(frame);hit()}
 })
 zone.addEventListener('pointerup',e=>stop(e,true))
 zone.addEventListener('pointercancel',e=>stop(e,false))
 zone.addEventListener('lostpointercapture',e=>stop(e,false))
 zone.addEventListener('pointerleave',e=>{if(!drag?.ghost)stop(e,false)})
 zone.addEventListener('keydown',e=>{if(e.key==='Escape')stop(null,false)})
}


// Standalone GLB reader for the optional Owlbear Dice 2.0 rounded tool mesh.
const roundedMesh=(()=>{
 const model=document.querySelector('#rounded-d6')
 if(!model)return null
 const bytes=Uint8Array.from(atob(model.textContent.trim()),x=>x.charCodeAt(0))
 const offset=new DataView(bytes.buffer).getUint32(12,true)+28
 const coords=new Float32Array(bytes.buffer,offset,193*3)
 const unique=new Map()
 for(let j=0;j<coords.length;j+=3){
 let v=Array.from(coords.subarray(j,j+3),x=>62.5*x)
 unique.set(v.join(),v)
 }
 return [...unique.values()]
})()
function roundedHull(axes,i){
 const [u,v,w]=axes
 let pts=roundedMesh.map(([x,y,z])=>[x*u[0]+y*v[0]+z*w[0],x*u[1]+y*v[1]+z*w[1]]).sort((a,b)=>a[0]-b[0]||a[1]-b[1])
 function half(){
 let h=[]
 for(let p of pts){
 while(h.length>=2){
 let a=h.at(-2),b=h.at(-1)
 if((b[0]-a[0])*(p[1]-a[1])>(b[1]-a[1])*(p[0]-a[0]))break
 h.pop()
 }
 h.push(p)
 }
 h.pop();return h
 }
 let left=half();pts.reverse()
 g.beginPath();for(let p of left.concat(half()))g.lineTo(...p);g.closePath()
 let shine=g.createLinearGradient(-40,-46,33,53)
 ;[i?'#ffe1bc':'#d8f1ff','#fff3c3',i?'#a63e20':'#52687b',i?'#4d1420':'#101728','#ffe3ab',i?'#75251e':'#384d62'].forEach((col,k)=>shine.addColorStop([0,.09,.21,.73,.88,1][k],col))
 g.fillStyle=shine;g.fill();g.clip()
}

// Seeded 3D box trajectories. The numbering is fixed once for the entire throw.
let lastThrow
function simulate(e,trial){
 const key=e.pools.flat().join('')
 if(!trial&&lastThrow?.key===key)return lastThrow.frames
 const {World,Body,Box,Vec3:V}=Rigid
 let seed=trial||castSeeds[Number(key)%castSeeds.length],rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 let world=new World({gravity:new V(0,0,-39),allowSleep:true})
 world.solver.iterations=12
 Object.assign(world.defaultContactMaterial,{friction:.19,restitution:.29,contactEquationRelaxation:4})
 function add(x,y,z,a,b,c,mass=0){
 let body=new Body({mass,shape:new Box(new V(a,b,c)),position:new V(x,y,z),angularDamping:.41,linearDamping:.18,sleepSpeedLimit:.19,sleepTimeLimit:.1})
 world.addBody(body);return body
 }
 add(0,0,-1,10,6,1)
 for(let x of [-7.1,0,7.1])add(x,0,3,.15,4,4)
 for(let y of [-1.69,1.69])add(0,y,3,9,.15,4)
 let dice=e.pools.flat().map((n,j)=>{
 let d=j<3?1:-1,k=j%3,b=add(-d*(6.12-k*1.59),(k-1)*.51,1.16+rand()*.7,.5,.5,.5,1)
 b.quaternion.setFromEuler(rand()*3,rand()*3,rand()*3)
 b.velocity.set(d*(8+rand()*5),rand()*8-4,1+rand()*3)
 b.angularVelocity.set(rand()*28-14,d*(10+rand()*15),rand()*24-12)
 return b
 })
 let frames=[],basis=[new V(1,0,0),new V(0,1,0),new V(0,0,1)]
 for(let j=0;j<178;j++){
 world.step(1/120)
 frames.push(dice.map((b,t)=>({x:450+b.position.x*59,y:95+b.position.y*59,z:(b.position.z-.5)*59,i:+(t>=3),k:t%3,n:Number(key[t]),axes:basis.map(v=>b.quaternion.vmult(v).toArray())})))
 if(j>108&&dice.every(b=>b.sleepState===Body.SLEEPING))break
 }
 // Pick the upward normal and the most readable quarter-turn around it.
 frames.at(-1).forEach(({axes},j)=>{
 let h=axes.reduce((m,v,l)=>Math.abs(v[2])>Math.abs(axes[m][2])?l:m,0),s=Math.sign(axes[h][2])
 let a=(h+1)%3,b=(h+2)%3
 if(Math.abs(axes[b][0])>Math.abs(axes[a][0]))[a,b]=[b,a]
 let sign=Math.sign(axes[a][0]),other=sign*s*(a===(h+1)%3?1:-1)
 for(let f of frames){
 let p=f[j],v=p.axes
 p.axes=[v[a].map(x=>x*sign),v[b].map(x=>x*other),v[h].map(x=>x*s)]
 }
 })
 lastThrow={key,frames};return frames
}
function jewel(p){
 const [u,v,h]=p.axes,neg=v=>v.map(x=>-x),n=p.n
 const sides=[1,2,3].filter(a=>a!==Math.min(n,7-n))
 let scale=59+Math.max(0,p.z)*.05
 g.save();g.scale(scale/100,scale/100)
 if(roundedMesh)roundedHull(p.axes,p.i)
 for(let [a,b,z,num] of [[u,v,h,n],[neg(u),v,neg(h),7-n],[neg(h),v,u,sides[0]],[h,v,neg(u),7-sides[0]],[u,neg(h),v,sides[1]],[u,h,neg(v),7-sides[1]]]){
 if(z[2]<.002)continue
 g.save();g.transform(a[0],a[1],b[0],b[1],49*z[0],49*z[1])
 if(roundedMesh)g.scale(.88,.88)
 g.fillStyle='#211722';g.fillRect(-50,-50,100,100);mineral(num,p.i)
 let light=.82*z[2]-.34*z[0]-.46*z[1]
 g.fillStyle='rgba(10,4,21,'+Math.max(0,.57-.67*light)+')';g.fillRect(-50,-50,100,100)
 let flash=Math.max(0,light-.86)*2
 if(flash){g.fillStyle='rgba(255,238,202,'+flash+')';g.fillRect(-49,-49,98,98)}
 g.restore()
 }
 g.restore()
}





const castSeeds=[6,24,25,26,32,34,37,42,97,103,113,117,122,123,129,144,146,155,161,168,170,177,181,187,202,212,214,217,220,227,232,242,271,282,283,288,289,308,322,323,324,330,333,338,344,348,352,365,366,369,370,373,375,383,396,398,408,414,416,425,429,438,446,466]

// Felt tray. Fixed-step contact simulation; the supplied rolls remain authoritative.
const surfaces=new Map()
function mineral(n,i){
 let key=i*10+n
 if(!surfaces.has(key)){
 let tile=document.createElement('canvas');tile.width=tile.height=200
 let ctx=tile.getContext('2d'),seed=key*61+17,rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 ctx.beginPath();ctx.roundRect(1,1,198,198,19);ctx.clip()
 let f=ctx.createLinearGradient(15,0,148,208)
 ;[i?'#ffb179':'#a4d4df',i?'#a53021':'#30536a',i?'#350e1a':'#0e152e',i?'#ab5c46':'#528596'].forEach((v,k)=>f.addColorStop([0,.2,.84,1][k],v))
 ctx.fillStyle=f;ctx.fillRect(0,0,200,200)
 for(let k=0;k<680;k++){ctx.fillStyle=rnd()>.5?'#fff4db':'#150e18';ctx.globalAlpha=rnd()**3*.77;let w=.7+rnd()**4*4;ctx.fillRect(rnd()*200,rnd()*200,w,w*.68)}
 ctx.globalAlpha=1
 for(let j=0;j<14;j++){
 let x=rnd()*260-50,y=rnd()*150
 ctx.beginPath();ctx.moveTo(x,y-80)
 for(let l=0;l<40;l++){x+=rnd()*18-7;y+=rnd()*9;ctx.lineTo(x,y-80)}
 ctx.strokeStyle=j%3?'#fff8db30':'#08072046';ctx.lineWidth=.6+rnd()*2.5;ctx.stroke()
 }
 ctx.strokeStyle='#ffdf9b';ctx.lineWidth=5;ctx.strokeRect(6,6,188,188)
 for(let k=0;k<4;k++){ctx.translate(200,0);ctx.rotate(Math.PI/2);ctx.beginPath();ctx.moveTo(11,54);ctx.lineTo(15,15);ctx.lineTo(54,11);ctx.lineTo(28,21);ctx.lineTo(21,28);ctx.closePath();ctx.fillStyle='#ffda94';ctx.fill()}
 ctx.beginPath();ctx.roundRect(1,1,198,198,14);ctx.lineWidth=4;ctx.strokeStyle='#211920';ctx.stroke()
 ctx.beginPath();ctx.roundRect(7,7,186,186,15);ctx.strokeStyle='#ffffff68';ctx.lineWidth=2.5;ctx.stroke()
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 135px Georgia';ctx.shadowColor='#0b0914';ctx.shadowBlur=5;ctx.shadowOffsetY=4;ctx.strokeStyle='#210f12';ctx.lineWidth=7;ctx.strokeText(n,100,105);ctx.fillStyle='#fff4d1';ctx.fillText(n,100,105)
 if(n===6)ctx.fillRect(80,166,40,5)
 let shine=ctx.createLinearGradient(0,0,65,185)
 ;['#fff9e36b','#ffffff03','#ffffff00','#0c070c60'].forEach((c,j)=>shine.addColorStop([0,.17,.8,1][j],c))
 ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.fillStyle=shine;ctx.fillRect(0,0,200,200)
 for(let j=0;j<36;j++){let x=rnd()*200,y=rnd()*200;ctx.fillStyle='#fff1d696';ctx.fillRect(x,y,4,1);ctx.fillRect(x+1,y-1,1,4)}
 surfaces.set(key,tile)
 }
 g.drawImage(surfaces.get(key),-50,-50,100,100)
}
let trayMaterial=false
function trayRoll(){
 return resolve({ids:[0,3],pools:[0,1].map(()=>Array.from({length:3},()=>{let n;do{n=crypto.getRandomValues(new Uint8Array(1))[0]}while(n>=252);return n%6+1})),mods:[0,0]})
}
function runTray(ctx,e,check=()=>true,elapsed=0){
 return new Promise((ok,fail)=>{
 let start=performance.now()-elapsed
 function tick(now){
 try{if(!check())return ok(false)
 let age=Math.max(0,now-start);paintTray(ctx,e,age)
 if(age<2190)requestAnimationFrame(tick);else ok(true)
 }catch(err){fail(err)}
 }
 requestAnimationFrame(tick)
 })
}

function paintTray(ctx,e,age){
 let old=g;g=ctx;trayMaterial=true
 try{
 ctx.setTransform(ctx.canvas.width/900,0,0,ctx.canvas.height/230,0,0)
 ctx.clearRect(0,0,900,230)
 if(!e){text('选择头像，再点对方棋子指定目标',450,110,23,'#c3b199');return}
 const frames=e.motion??=simulate(e),step=frames[Math.min(frames.length-1,Math.floor(age*.178))]
 const impact=age-1430,hit=impact>=0,pull=1-(1-clamp((age-1020)/175))**3
 for(let i of [0,1]){
 let center=i?684:216,color=i?'#ff8962':'#ffd276',loss=e.win===1-i
 g.save();g.translate(center,0);g.beginPath();g.rect(-216,0,432,230);g.clip()
 let wash=g.createRadialGradient(0,95,10,0,95,255)
 wash.addColorStop(0,i?'#48242a':'#233445');wash.addColorStop(1,'#0b0a10');g.fillStyle=wash;g.fillRect(-216,0,432,230)
 g.globalAlpha=.18
 for(let k=0;k<8;k++)ring(0,105,68+k*k*3,color)
 for(let j=-215;j<240;j+=11)line(j,0,j-30,46,color,.6)
 g.globalAlpha=1
 if(e.direct===i){text(hit?'单向受击':'未对拼',0,112,28,color);g.restore();continue}
 if(hit&&impact<150&&e.win>=0)g.translate(Math.sin(impact*.23)*(1-impact/150)*(loss?6:2),0)
 for(let p of step.slice(i*3,i*3+3).sort((a,b)=>a.z-b.z)){
 let kept=e.keep[i].includes(p.k),x=(p.x-center)*(.95-.95*pull)+pull*(p.k-1)*102,y=102+(23+(p.y-95)*.85)*(1-pull)
 g.save();g.translate(x,y)
 if(e.broken?.[i]===p.k&&age>=1100){
 let pen=g;pen.scale(.65,.65);shatter(0,0,p.n,i,clamp((age-1100)/300))
 pen.fillStyle='#ff9676';pen.font='bold 38px Georgia';pen.textAlign='center';pen.fillText('×'+p.n,0,10);pen.restore();continue
 }
 if(hit&&loss){g.scale(.65,.65);shatter(0,0,p.n,i,clamp(impact/325));g.restore();continue}
 g.save();g.translate(5+p.z*.06,10);g.scale(1,.72);glow(0,0,54+p.z*.1,p.z>12?'#0000008c':'#000000fa');g.restore()
 g.translate(0,-p.z*.09*(1-pull))
 if(age>=1160){
 if(!kept)g.globalAlpha=.38
 else{g.shadowColor=color;g.shadowBlur=13;g.strokeStyle=color;g.lineWidth=2;g.strokeRect(-32,-32,64,64);g.shadowBlur=0}
 }
 if(pull===1)mineralAtRest(p)
 else jewel({...p,axes:p.axes.map((v,j)=>v.map((n,k)=>n*(1-pull)+(j===k?pull:0)))})
 g.restore()
 }
 g.fillStyle='#100e17ea';g.fillRect(-216,0,432,39);if(age>=1120)g.fillRect(-216,160,432,70)
 line(-216,39,216,39,color,1);if(age>=1120)line(-216,161,216,161,color,1)
 g.textAlign='left';g.textBaseline='middle';g.fillStyle=color;g.font='bold 21px Georgia,SimSun,serif'
 g.fillText((i?'乙  /  ':'甲  /  ')+(e.labels?.[i]||['甲方','乙方'][i]),-200,21,277)
 if(hit){
 let tag=e.win<0?'平 局':loss?'败 北':'胜 出'
 g.fillStyle=loss?'#9c3027':e.win<0?'#716a65':'#ffd17a'
 g.beginPath();g.moveTo(98,39);g.lineTo(122,0);g.lineTo(216,0);g.lineTo(216,39);g.fill()
 text(tag,164,20,22,loss||e.win<0?'#ffefe3':'#20141a')
 if(loss&&impact>105){
 text('拼 点 失 败',0,90,31,'#ff947b')
 text('原骰   '+e.pools[i].join('   ·   '),0,128,19,'#f6cbb5')
 }
 }
 if(age<1160)text('投   掷   中',0,213,16,color)
 else{
 let [a,b]=e.keep[i].map(k=>e.pools[i][k])
 text(a+' + '+b+(age>=1290?'  '+sign(e.mods[i])+'  =':''),-72,196,26,'#f5e9d5')
 if(age>=1290){line(44,172,33,220,color,2);g.font='bold 52px Georgia';g.fillStyle=color;g.textAlign="center";g.fillText(e.tot[i],119,194)}
 }
 if(hit&&impact<330&&e.win>=0){
 let t=impact/330
 g.globalAlpha=(1-t)**3;g.fillStyle=loss?'#ff805d':'#ffdc84';g.fillRect(-216,0,432,230)
 g.globalAlpha=1-t
 for(let j=0;j<33;j++){
 let a=j*2.4,r=(12+17*(j%10))*Math.sqrt(t)
 line(r*Math.cos(a),103+r*Math.sin(a)*.56,(r+26)*Math.cos(a),103+(r+26)*Math.sin(a)*.56,j%2?'#fff1c8':color,j%4+1)
 }
 line(-230,160+t*35,230,20+t*35,'#fff4c7',10*(1-t))
 }
 g.restore()
 }
 text(hit&&e.override!=null?'判':hit?(['>','<'][e.win]||'='):'VS',450,114,22,gold)
 }finally{g=old;trayMaterial=false}
}
function mineralAtRest(p){if(roundedMesh)jewel({...p,z:0,axes:[[1,0,0],[0,1,0],[0,0,1]]});else{g.scale(.59,.59);mineral(p.n,p.i)}}



// Passenger insignia and chapter ambience. Presentation only.
function banner(c,x,y,i,color,age,loss,art){
 let hit=age-1430,impact=loss&&hit>=0&&hit<390?Math.sin(hit/390*Math.PI)*(1-hit/440):0
 c.save();c.translate(x,y);c.rotate((i?1:-1)*impact*.23)
 let open=1-(1-clamp(age/280))**3
 c.scale(.9+.1*open,.9+.1*open)
 const shape=(pts,fill,stroke,width=1)=>{
 c.beginPath();for(let p of pts)c.lineTo(...p);c.closePath();c.fillStyle=fill;c.fill()
 c.strokeStyle=stroke;c.lineWidth=width;c.stroke()
 }
 c.shadowColor='#080307';c.shadowBlur=5
 let cloth=i?'#6a211b':'#263442'
 if(loss&&hit>=0)cloth='#34272a'
 let tip=33+open*38
 shape([[-24,21],[24,21],[20,tip-14],[0,tip],[-20,tip-14]],cloth,color,1.5)
 shape([[-15,32],[15,32],[13,tip-16],[0,tip-7],[-13,tip-16]],cloth,color,.7)
 for(let d of [-1,1]){
 c.save();c.scale(d,1)
 shape([[28,-18],[51,-31],[44,-13],[34,-4]],cloth,color)
 shape([[32,-5],[49,-13],[41,1],[33,9]],cloth,color)
 shape([[34,8],[45,4],[37,18],[32,19]],cloth,color)
 c.restore()
 }
 c.shadowBlur=0
 for(let r of [32,36]){
 c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.lineWidth=r===32?3:1;c.strokeStyle=r===32?'#151418':color;c.stroke()
 }
 c.strokeStyle=color;c.lineWidth=2
 for(let j=0;j<20;j++){
 let a=j*Math.PI/10
 c.beginPath();c.moveTo(34*Math.cos(a),34*Math.sin(a));c.lineTo(37*Math.cos(a),37*Math.sin(a));c.stroke()
 }
 shape([[-8,-35],[0,-46],[8,-35],[0,-29]],cloth,color)
 if(open>.72){
 c.fillStyle=color;c.font='bold 14px Georgia,SimSun';c.textAlign='center';c.textBaseline='middle'
 c.fillText(({雷霆:'ϟ',余音:'◎',墨迹:'◆',烛火:'✦',蝶翼:'⋈'})[art?.motif]|| (i?'Ⅱ':'Ⅰ'),0,47)
 }
 c.restore()
}
function atmosphere(c,w,h,t,theme){
 c.save()
 let tint=theme==='月夜'?'#122c4c':theme==='干花'?'#433022':theme==='婚礼'?'#73350e':theme==='聚巢'?'#08060c':theme==='余烬'?'#42140e':'#080815'
 let fade=Math.min(1,t/210,Math.max(0,(2220-t)/260))
 c.globalAlpha=fade
 let vignette=c.createRadialGradient(w*.5,h*.46,h*.19,w*.5,h*.5,Math.hypot(w,h)*.55)
 vignette.addColorStop(0,tint+'00');vignette.addColorStop(1,tint+'b0')
 c.fillStyle=vignette;c.fillRect(0,0,w,h)
 if(theme&&theme!=='常夜'){
 for(let j=1;j<=52;j++){
 let k=theme==='聚巢',ash=theme==='余烬',v=j%7+2
 let x=(j*237.17+t*.018*v+13*Math.sin(j+t/650))%(w+44)-22,y=((j*113+(ash?-1:1)*v*.021*t+5000)%(h+36))-18
 c.save();c.translate(x,y);c.rotate(j+t*.0017)
 c.globalAlpha=fade*(k?.83:.22+.47*(j%5)/5)
 c.fillStyle=k?'#050407':ash?'#ff9642':j%2?'#ffedcf':'#fffaf3'
 c.beginPath();c.ellipse(0,0,v*.72,v*(ash?.12:.35),0,0,7);c.fill()
 if(k){c.beginPath();c.arc(v*.84,0,v*.25,0,7);c.fill()}
 c.restore()
 }
 }
 c.restore()
}
function traceArt(c,p,q,art,t,color){
 let type=art?.motif
 if(!type||type==='素描'||t<250||t>=1780)return
 let dx=q.x-p.x,dy=q.y-p.y,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len
 let phase=Math.floor(t/55),power=t>1430?1-(t-1430)/350:clamp((t-250)/330)
 c.save();c.translate(p.x,p.y);c.globalAlpha=power*.85
 if(type==='余音'){
 for(let k=0;k<3;k++){
 let f=(t/920+k/3)%1
 c.globalAlpha=power*(1-f)*.72;c.strokeStyle='#a6efff';c.lineWidth=2
 c.beginPath();c.arc(0,0,36+f*62,0,7);c.stroke()
 }
 }else if(type==='雷霆'){
 c.shadowColor='#74cdff';c.shadowBlur=9;c.strokeStyle='#d9f7ff';c.lineWidth=1.8
 c.beginPath();for(let j=0;j<=18;j++){
 let f=j/18,k=Math.sin(f*3.14)*Math.sin(phase*15+j*27)*11
 let d=34+(len-68)*f*(t>1430?1:.46)
 c.lineTo(ux*d-uy*k,uy*d+ux*k)
 }c.stroke()
 }else for(let j=0;j<24;j++){
 let f=(j*.23+t/960)%1,a=j*2.4,r=37+35*f
 c.save();c.translate(Math.cos(a)*r,Math.sin(a)*r-(type==='烛火'?f*35:0));c.rotate(a+f*3)
 c.fillStyle=type==='墨迹'?'#080910':type==='蝶翼'?'#ffefcf':'#ffad48'
 c.globalAlpha=power*(1-f);c.beginPath();c.ellipse(0,0,6,2.4,0,0,7);c.fill()
 if(type==='蝶翼'){c.beginPath();c.ellipse(4,3,6,2,.85,0,7);c.fill()}
 c.restore()
 }
 c.restore()
}

// Stage directions inspired by 病村. No gameplay modifiers or plot triggers.
const villagePresets={
 '村口 · 暮霭':[52,22,10,0],
 '干花笔记':[24,76,22,0],
 '五界分株礼':[40,27,55,70],
 '血盲':[50,0,4,92],
 '祭典之后':[18,52,72,9]
}
function weatherSpec(v){
 if(!v||!Array.isArray(v.layers))return null
 return {preset:Object.hasOwn(villagePresets,v.preset)?v.preset:'村口 · 暮霭',layers:[0,1,2,3].map(i=>Math.min(100,Math.max(0,Number(v.layers[i])||0))),speed:Math.min(2,Math.max(.25,Number(v.speed)||1))}
}
function paintVillage(c,w,h,spec,now){
 let [fog,petal,fire,blood]=spec.layers.map(n=>Math.min(100,Math.max(0,Number(n)||0))),t=now*.001*spec.speed
 const hash=j=>{let n=Math.sin(j*74.121)*9533;return n-Math.floor(n)}
 c.save()
 if(fog){
 c.globalAlpha=fog*.006
 let wash=c.createLinearGradient(0,0,0,h)
 wash.addColorStop(0,'#41555399');wash.addColorStop(.58,'#65817b11');wash.addColorStop(1,'#a6ae96c9')
 c.fillStyle=wash;c.fillRect(0,0,w,h)
 for(let i=0;i<11;i++){
 let x=(hash(i+3)*(w+700)+t*(9+hash(i)*12))%(w+700)-350,y=h*(.68+.28*hash(91+i)) + Math.sin(i+t*.37)*20
 c.save();c.translate(x,y);c.scale(1,.22+hash(i)*.16)
 let f=c.createRadialGradient(0,0,1,0,0,365)
 f.addColorStop(0,'#b8c8b6c2');f.addColorStop(1,'#adbda600')
 c.fillStyle=f;c.fillRect(-365,-365,730,730);c.restore()
 }
 }
 if(blood){
 let pulse=.84+.12*Math.sin(t*2.2)+.035*Math.sin(t*5)
 c.globalAlpha=blood*.009*pulse
 c.save();c.scale(w,h)
 let tone=c.createRadialGradient(.5,.47,.21,.5,.47,.67)
 tone.addColorStop(0,'#4b091000');tone.addColorStop(.65,'#5b0d18a6');tone.addColorStop(1,'#240408f0')
 c.fillStyle=tone;c.fillRect(0,0,1,1);c.restore()
 for(let j=0;j<5;j++){
 c.save();c.translate((.5+.45*Math.cos(j*1.256-1.57))*w,(.5+.44*Math.sin(j*1.256-1.57))*h)
 c.strokeStyle='#ef9d6480';c.lineWidth=1.2
 for(let k=0;k<7;k++){
 c.rotate(2.6928);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-14,-12,12,-23,0,-42*pulse);c.bezierCurveTo(20,-10,-5,-4,0,0);c.stroke()
 }
 c.restore()
 }
 }
 for(let j=0;j<Math.floor(fire*.92);j++){
 let f=(t*(.04+.08*hash(j+53))+hash(j+6))%1,x=w*hash(j+22)+Math.sin(t*.91+j+f*7)*25,y=h*(1-f*.91)
 c.globalAlpha=Math.sin(f*Math.PI)*(.57+.38*Math.sin(j+3*t))
 c.beginPath();c.arc(x,y,.7+hash(j)*1.5,0,7);c.fillStyle='#ffd082';c.fill()
 c.beginPath();c.arc(x,y,4,0,7);c.fillStyle='#ffa44230';c.fill()
 }
 for(let j=0;j<Math.ceil(petal*.69);j++){
 let f=(t*(.026+.041*hash(j+16))+hash(j+2))%1
 let x=((hash(j+4)*(w+160)+90+t*16)%(w+160))-80+24*Math.sin(t*.68+j*7),y=f*(h+60)-30
 c.save();c.translate(x,y);c.rotate(j+t*.56+Math.sin(t*.6+j));c.scale(.35+hash(j+5),.28+.66*Math.abs(Math.cos(j+t*.95)))
 c.globalAlpha=.86*Math.sin(f*Math.PI)
 c.beginPath();c.moveTo(-9,0);c.quadraticCurveTo(-5,-7,7,-1);c.quadraticCurveTo(8,8,-9,0)
 c.fillStyle=['#b9945f','#f1c395','#934538','#ece0b5'][j%4];c.fill()
 c.beginPath();c.moveTo(-10,0);c.lineTo(4,0);c.strokeStyle='#5c3827';c.stroke();c.restore()
 }
 c.restore()
}
function villageDesk(area,host,value,commit,personal){
 let card=document.createElement('section');card.className='weatherDesk'
 card.innerHTML='<header>病村　/　持续舞台</header><canvas width="680" height="176"></canvas><div class="weatherChoices"></div><div class="sliders"></div><div class="weatherBtns"></div>'
 area.append(card)
 let sky=card.querySelector('canvas'),pen=sky.getContext('2d'),btns=card.querySelector('.weatherBtns')
 let data=weatherSpec(value)||{preset:'村口 · 暮霭',layers:[...villagePresets['村口 · 暮霭']],speed:1}
 function action(parent,text,cb){let b=document.createElement('button');b.textContent=text;b.onclick=cb;parent.append(b);return b}
 let ranges=['湿雾','干花','余火','血色','流速'].map((title,i)=>{
 let row=document.createElement('label'),r=document.createElement('input'),v=document.createElement('output')
 r.type='range';r.min=i===4?25:0;r.max=i===4?200:100
 r.oninput=()=>{if(i===4)data.speed=r.value/100;else data.layers[i]=+r.value;v.textContent=r.value+'%'}
 row.append(title,r,v);card.querySelector('.sliders').append(row);return r
 })
 function refresh(){
 ranges.forEach((r,i)=>{r.value=i===4?data.speed*100:data.layers[i];r.oninput()})
 for(let b of card.querySelectorAll('.weatherChoices button'))b.classList.toggle('chosen',b.textContent===data.preset)
 }
 for(let [name,layers] of Object.entries(villagePresets))action(card.querySelector('.weatherChoices'),name,()=>{data.preset=name;data.layers=[...layers];refresh()})
 refresh()
 if(host){
 action(btns,'开启 / 更新',()=>commit(weatherSpec(data)))
 action(btns,'关闭持续动效',()=>commit(null))
 }
 action(btns,'本机隐藏 / 恢复',personal)
 let last=0
 function frame(t){
 if(!card.isConnected||!card.closest('dialog')?.open)return
 if(t-last>44){pen.clearRect(0,0,680,176);paintVillage(pen,680,176,data,t);last=t}
 requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}


// Transparent Owlbear modal. Labels and public vitals stay local to this viewport.
const stageToken=new URLSearchParams(location.search).get('wmStage')
function mapStage(obr,token,enabled,warn){
 const key=crypto.randomUUID(),id='cn.westmarch.stage.'+key
 let bc=typeof BroadcastChannel==='function'?new BroadcastChannel(id):null
 let feed=[],expiry
 let labels=[],labelTimer,labelBusy=false,results=[],selection=[],health=[],lastFrame=''
 const sizes=new Map()
 // Cache world dimensions, never screen positions. Moving a token is a cheap update.
 function measure(t){
  const sig=JSON.stringify([t.image?.width,t.image?.height,t.grid,t.scale,t.rotation,t.type])
  if(sizes.get(t.id)?.sig===sig)return
  const size={sig,rx:32,ry:32,dx:0,dy:0}
  sizes.set(t.id,size)
  const origin=t.position
  obr.scene.items.getItemBounds([t.id]).then(bounds=>{
   if(sizes.get(t.id)!==size||!(bounds?.width>0&&bounds.height>0))return
   const pos=token(t.id)?.position
   if(!pos||pos.x!==origin.x||pos.y!==origin.y){sizes.delete(t.id);return}
   size.rx=bounds.width/2;size.ry=bounds.height/2
   if(Number.isFinite(bounds.center?.x+bounds.center?.y)){
    size.dx=bounds.center.x-origin.x;size.dy=bounds.center.y-origin.y
   }
   project()
  }).catch(()=>{})
 }
 async function project(){
  if(labelBusy||!ready||(!labels.length&&!health.length))return
  labelBusy=true
  try{
   // Share one pan/zoom transform across the entire formation.
   const [origin,far]=await Promise.all([{x:0,y:0},{x:1024,y:1024}].map(p=>obr.viewport.transformPoint(p)))
   const zoom=(far.x-origin.x)/1024
   if(!ready||!Number.isFinite(zoom)||zoom<=0)return
   const point=b=>{
    const t=token(b.id),s=sizes.get(b.id)
    if(!t?.position)return null
    const x=origin.x+(t.position.x+(s?.dx||0))*zoom,y=origin.y+(t.position.y+(s?.dy||0))*zoom
    const rx=(s?.rx||32)*zoom,ry=(s?.ry||32)*zoom
    return {...b,x,y,rx,ry,gap:t.type==='LABEL'?8:t.text?.plainText||!t.image?.height?30:12,toolbar:!!b.selected}
   }
   const packet={badges:labels.map(point).filter(Boolean),vitals:health.map(point).filter(Boolean)}
   const frame=JSON.stringify(packet)
   if(lastFrame!==frame){lastFrame=frame;bc.postMessage(packet)}
  }catch{}finally{labelBusy=false}
 }
 function syncBadges(){
  // Targeting always has priority over the last result, independently for each player.
  labels=selection.length?selection:results
  if(labels.length||health.length){
   if(!bc||!obr)return
   if(!opened)open()
   if(!labelTimer)labelTimer=setInterval(project,90)
   project()
  }else{
   clearInterval(labelTimer);labelTimer=null;lastFrame=''
   bc?.postMessage({badges:[],vitals:[]});if(!active&&!weather)stop()
  }
 }
 function vitals(next){
  if(!bc||!obr)return
  const ids=new Set(next.map(v=>v.id))
  for(const id of sizes.keys())if(!ids.has(id))sizes.delete(id)
  for(const b of next){const t=token(b.id);if(t)measure(t)}
  health=next;syncBadges()
 }
 function badges(next){selection=next;syncBadges()}
 function report(next){results=next;if(!selection.length)syncBadges()}
 let spotTimer,weather=null,opened=false,ready=false,active=null,op=Promise.resolve(),timer,checking=false
 if(bc)bc.onmessage=({data})=>{
 if(data==='ready'){ready=true;lastFrame='';bc.postMessage({sky:weather});bc.postMessage({feed,left:innerWidth});send();project()}
 if(data==='gone'){opened=ready=false}
 }
 function send(){if(ready&&active?.points)bc.postMessage({...active,arrows:enabled(active.ids)})}
 async function sample(){
 if(checking||!active)return
 if(!active.preview&&Date.now()-active.start>3200){stop();return}
 let now=active
 checking=true
 try{
 let items=now.ids.map(token)
 if(items.some(x=>!x)){stop();return}
 let points=await Promise.all(items.map(x=>obr.viewport.transformPoint(x.position)))
 if(now!==active||points.some(p=>!Number.isFinite(p?.x)||!Number.isFinite(p?.y)))return
 if(now.preview&&active.points&&points.every((p,i)=>p.x===active.points[i].x&&p.y===active.points[i].y))return
 active.points=points;send()
 }catch{}finally{
  checking=false
  if(active&&now!==active)sample()
 }
 }
 async function open(){
 if(!obr||!bc||opened)return
 op=op.then(async()=>{
 if(opened)return
 await obr.modal.open({id,url:'/index.html?wmStage='+key,fullScreen:true,hidePaper:true,hideBackdrop:true,disablePointerEvents:true})
 opened=true
 }).catch(()=>warn('地图演出未打开，仍可在右栏查看'))
 await op
 }
 function play(cast){
 if(!obr||!bc)return
 clearInterval(timer)
 active={...cast,event:crypto.randomUUID()}
 open();sample();timer=setInterval(sample,cast.preview?105:55)
 }
 function stop(close=true){
 clearInterval(timer);active=null;bc?.postMessage(null)
 if(close&&!feed.length&&!labels.length&&!health.length&&!weather&&obr)op=op.then(async()=>{
  // Another selection may already be using this same transparent window.
  if(!opened||active||feed.length||labels.length||health.length||weather)return
  opened=ready=false;await obr.modal.close(id)
 }).catch(()=>{})
 }
 function climate(v){
 clearInterval(spotTimer)
 weather=v
 if(v?.show?.actor&&Date.now()-v.show.start<7500){
 const updateSpot=async()=>{
 if(weather!==v||Date.now()-v.show.start>7500){clearInterval(spotTimer);return}
 let item=token(v.show.actor)
 if(!item)return
 try{let point=await obr.viewport.transformPoint(item.position);if(weather===v)bc?.postMessage({spot:point})}catch{}
 }
 spotTimer=setInterval(updateSpot,110)
 }
 if(!v&&!active)stop()
 else open()
 bc?.postMessage({sky:v})
 }
 function announce(rows=[]){
  clearTimeout(expiry)
  feed=rows.slice(-3)
  if(feed.length){
   open()
   expiry=setTimeout(()=>announce(),8500)
  }
  bc?.postMessage({feed,left:innerWidth})
  if(!feed.length&&!active&&!weather)stop()
 }
 window.addEventListener('pagehide',()=>{clearTimeout(expiry);feed=[];weather=null;labels=[];health=[];clearInterval(labelTimer);stop()})
 return {open,play,stop,climate,announce,badges,report,vitals}
}
function stageWindow(){
 document.body.replaceChildren()
 let canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 document.body.append(canvas)
 canvas.style='position:fixed;inset:0;width:100%;height:100%;pointer-events:none'
 let channel=new BroadcastChannel('cn.westmarch.stage.'+stageToken)
 let badges=[],health=[]
 const pulses=vitalFeedback()
 let state=null,raf=0,sky=null,last=0,intro=null,spot=null
 const feed=document.createElement('aside')
 feed.className='wj-score-feed';feed.setAttribute('aria-live','polite');document.body.append(feed)
 function showScores(rows){
  const old=new Map([...feed.children].map(el=>[el.dataset.record,el]))
  const next=rows.slice(-3).reverse().map(({record,sides})=>{
   const line=old.get(record)||document.createElement('div')
   if(old.has(record))return line
   line.dataset.record=record
   for(const side of sides){
    const who=document.createElement('span'),avatar=document.createElement('b'),name=document.createElement('span'),score=document.createElement('strong'),result=document.createElement('em')
    who.className=side.result==='胜'?'won':side.result==='负'?'lost':'draw'
    avatar.textContent=side.name[0]||'?'
    if(/^https:\/\//.test(side.url)){
     const img=new Image();img.alt='';img.onload=()=>avatar.replaceChildren(img);img.src=side.url
    }
    name.textContent=side.name
    score.textContent=side.total
    result.textContent=side.result
    who.append(avatar,name,score,result);line.append(who)
   }
   return line
  })
  feed.replaceChildren(...next)
 }
 function tick(){
 raf=0
 let age=state?Math.max(0,Date.now()-state.start):3000
 if((age>=2500||state?.preview)&&sky&&performance.now()-last<39){raf=requestAnimationFrame(tick);return}
 last=performance.now()
 let ratio=Math.min(devicePixelRatio,1.5)
 if(canvas.width!==Math.round(innerWidth*ratio)||canvas.height!==Math.round(innerHeight*ratio)){
 canvas.width=Math.round(innerWidth*ratio);canvas.height=Math.round(innerHeight*ratio)
 }
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,innerWidth,innerHeight)
 if(sky){paintVillage(ctx,innerWidth,innerHeight,sky,Date.now()%3600000);paintFront(ctx,innerWidth,innerHeight,sky.front,Date.now()%3600000)}
 if(intro)stageTitle(ctx,innerWidth,innerHeight,intro,spot)
 if(state?.preview)drawEncounter(ctx,state,Math.min(age,420),innerWidth,innerHeight)
 const reserved=drawVitals(ctx,health,innerWidth,innerHeight)
 if(badges.length&&(!state||state.preview||age>=2500))drawOrderBadges(ctx,badges,innerWidth,innerHeight,reserved)
 const moving=pulses(ctx,health,innerWidth,innerHeight)
 if(age>=2500&&!sky&&!state?.preview&&!moving)return
 if(state&&!state.preview&&age<2500)drawEncounter(ctx,state,age,innerWidth,innerHeight,health)
 if(state?.preview&&age>400&&!sky&&!moving)return
 raf=requestAnimationFrame(tick)
 }
 channel.onmessage=({data})=>{
 if(data?.badges){badges=data.badges;health=data.vitals||[];if(!raf)tick();return}
 if(data?.feed){
  const inset=(data.left||0)+84
  feed.style.left=innerWidth>=inset+380?inset+'px':'14px'
  showScores(data.feed);return
 }
 if(data?.spot){spot=data.spot;return}
 if(data&&'sky' in data){intro=data.sky?.show;spot=null;sky=weatherSpec(data.sky);if(sky)sky.front=skyConfig(data.sky.front);if(!raf)tick();return}
 if(!data){state=null;if(!raf)tick();return}
 if(state?.event!==data.event)state={...data,roll:data.preview?{win:-1}:reviewedRoll(data.pools,data.mods,data.broken,data.override)}
 else Object.assign(state,data)
 if(!raf&&(state.preview||Date.now()-data.start<2500))tick()
 }
 channel.postMessage('ready')
 window.addEventListener('resize',()=>{if(!raf)tick()})
 window.onpagehide=()=>channel.postMessage('gone')
}
function drawOrderBadges(ctx,badges,width,height,reserved=[]){
 ctx.save()
 ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.textBaseline='middle'
 const placed=[]
 for(const b of badges.slice().sort((a,b)=>Number(b.active)-Number(a.active))){
  const {x,y,text}=b,col=b.ink||(b.valid===false?'#dfad9b':b.valid?'#8aefcf':b.side?'#ff956b':'#ffd585')
  if(!Number.isFinite(x+y)||x<0||x>width||y<0||y>height)continue
  if(b.active||b.valid){
   ctx.beginPath();ctx.arc(x,y,Math.max(14,b.rx||32,b.ry||32)+(b.active?10:8),0,Math.PI*2)
   ctx.lineWidth=b.active?7:6;ctx.strokeStyle='#160f0ecc';ctx.stroke()
   ctx.lineWidth=b.active?3.5:3;ctx.strokeStyle=col;ctx.stroke()
  }
  const half=ctx.measureText(text).width/2+10
  const cx=Math.max(half+2,Math.min(width-half-2,x))
  let cy,score=Infinity
  const extent=Math.max(0,(b.ry||32)-32)
  for(const offset of [-60,-86,66,-112,94,120,-138,146]){
   const dy=offset+Math.sign(offset)*extent
   const ny=Math.max(13,Math.min(height-13,y+dy))
   const cost=placed.filter(p=>Math.abs(p.cx-cx)<half+p.half+3&&Math.abs(p.cy-ny)<25).length*5+
    badges.filter(p=>Math.abs(p.x-cx)<half+(p.rx||32)+3&&Math.abs(p.y-ny)<(p.ry||32)+20).length*8+
    reserved.filter(p=>Math.abs(p.x-cx)<half+p.rx+3&&Math.abs(p.y-ny)<p.ry+14).length*10+Math.abs(dy)/150+(dy>0&&b.active?3:0)
   if(cost<score){cy=ny;score=cost}
  }
  placed.push({cx,cy,half})
  ctx.strokeStyle=col;ctx.lineWidth=.9
  if(Math.abs(cy-y)>60+extent){ctx.beginPath();ctx.moveTo(x,y+Math.sign(cy-y)*(b.ry||32));ctx.lineTo(cx,cy);ctx.stroke()}
  ctx.fillStyle='#17100ef5'
  ctx.beginPath();ctx.moveTo(cx-half,cy);ctx.lineTo(cx-half+5,cy-11);ctx.lineTo(cx+half-5,cy-11)
  ctx.lineTo(cx+half,cy);ctx.lineTo(cx+half-5,cy+11);ctx.lineTo(cx-half+5,cy+11)
  ctx.closePath();ctx.fill();ctx.stroke()
  ctx.fillStyle=col;ctx.fillText(text,cx,cy)
 }
 ctx.restore()
}
function drawEncounter(c,s,t,w,h,units=[]){
 if(!s.preview)atmosphere(c,w,h,t,s.theme)
 const r=s.roll,colors=['#ffd26e','#ff7452'],[a,b]=s.points
 const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,nx=dx/len,ny=dy/len
 const bend=Math.min(100,len*.19)*(nx>=0?1:-1)
 const at=u=>[a.x+u*dx+ny*4*bend*u*(1-u),a.y+u*dy-nx*4*bend*u*(1-u)]
 const hit=t-1430,shock=clamp((hit-62)/320),won=r.win
 if(!s.preview&&won>=0)paintImpact(c,s.points[1-won],s.arts?.[won]?.motif,hit)
 s.points.forEach((p,i)=>traceArt(c,p,s.points[1-i],s.arts?.[i],t,colors[i]))
 function path(points,color,width,fill=false){
 c.beginPath();points.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y))
 c.lineJoin='round';c.lineCap='round';c.lineWidth=width;c.strokeStyle=color;c.stroke()
 if(fill){c.fillStyle=color;c.fill()}
 }
 function label(str,x,y,size,col,max=270){
 c.font='bold '+size+'px Georgia,SimSun,serif';c.textAlign='center';c.textBaseline='middle'
 c.fillStyle=col;c.fillText(str,x,y,max)
 }
 if(s.arrows&&len>14&&hit<0){
 c.save()
 if(s.waiting){c.globalAlpha=.68;c.setLineDash([11,7])}
 let trim=Math.min(.21,35/len)
 for(let i of [0,1]){
 if(s.dir===(i?'a':'b'))continue
 let u=i?1-trim:trim,v=s.dir==='both'?(i?.525:.475):1-u
 v=u+(v-u)*(1-(1-clamp(t/270))**3)
 if(Math.abs(v-u)<.01)continue
 let pts=Array.from({length:49},(_,j)=>{
 let f=j/48,[x,y]=at(u+(v-u)*f),z=Math.sin(23*f)*Math.sin(f*Math.PI)*1.1
 return [x+ny*z,y-nx*z]
 })
 let [x,y]=pts.at(-1),[p,q]=pts.at(-3),ang=Math.atan2(y-q,x-p)
 let tip=Math.min(16,len*.18),wing=j=>[x-tip*Math.cos(ang+j*.46),y-tip*Math.sin(ang+j*.46)]
 let head=[wing(1),[x,y],wing(-1),[x-9*Math.cos(ang),y-9*Math.sin(ang)],wing(1)]
 for(let shadow of [true,false]){
 let col=shadow?'#21151b':colors[i]
 path(pts,col,shadow?6:2.7);path(head,col,shadow?4:1,true)
 }
 }
 c.restore()
 }
 if(s.preview)return
 let [mx,my]=at(.5)
 if(len<175){mx=Math.max(65,Math.min(w-65,mx+(Math.abs(nx)<.65?105:0)));my=Math.max(24,Math.min(h-24,my+(Math.abs(nx)<.65?0:my>h/2?-85:85)))}
 if(hit>=0&&hit<250&&won>=0){
 let k=hit/250,start=s.points[won],end=s.points[1-won],v=1-(1-clamp(k*2.7))**3
 c.save();c.globalAlpha=(1-k)**1.6
 for(let j=-2;j<=2;j++){
 let off=j*5
 path([[start.x+off*ny,start.y-off*nx],[start.x+(end.x-start.x)*v+ny*off*.25,start.y+(end.y-start.y)*v-nx*off*.25]],j?colors[won]:'#fff9d4',j?2:6)
 }
 c.restore()
 }
 if(hit>=0&&hit<350&&won>=0){
 c.save();c.translate(mx,my);c.globalAlpha=1-shock
 let d=1-(1-shock)**3
 for(let j=0;j<38;j++){
 let angle=j*2.4,l=24+(j*47%135)*d,x=Math.cos(angle)*l,y=Math.sin(angle)*l*.7
 path([[x*.24,y*.24],[x,y]],j%3?colors[won]:'#fff9da',1+j%4)
 }
 path([[-160*d,48*d],[160*d,-48*d]],'#fff4cd',11*(1-shock));c.restore()
 }
 const scale=Math.min(1,Math.max(.54,(w-16)/515),h/340)
 const half=120*scale,vertical=Math.abs(dy)>Math.abs(dx)
 let cards=s.points.map(({x,y},i)=>{
 let dir=(i?1:-1)*(vertical?(dy>=0?1:-1):(dx>=0?1:-1))
 let X=x+(vertical?0:dir*(half+54)),Y=y+(vertical?dir*(dir===1?155:114):0)
 if(!vertical&&(X<half+5||X>w-half-5)){X=x;Y=y+(y>170?-121:164)}
 if(vertical&&(Y<85||Y>h-60)){Y=y;X=x+(x>w/2?-1:1)*(half+55)}
 return [Math.min(w-half-5,Math.max(half+5,X)),Math.min(h-59,Math.max(85,Y))]
 })
 if(Math.abs(cards[0][0]-cards[1][0])<half*2+6&&Math.abs(cards[0][1]-cards[1][1])<112){
 let middle=Math.min(h-153,Math.max(153,(a.y+b.y)/2)),top=dy>=0?0:1
 cards[top][1]=middle-94;cards[1-top][1]=middle+94
 }
 // Compare candidate positions for both cards together, including other pawns and bars.
 const spots=s.points.map(({x,y},i)=>{
  const dx=half+55
  return [cards[i],[x,y-126],[x-dx,y],[x+dx,y],[x,y+176],[x-dx,y-110],[x+dx,y-110]].map(([u,v],index)=>{
   const X=Math.max(half+5,Math.min(w-half-5,u)),Y=Math.max(86,Math.min(h-64,v))
   let score=index*5+Math.hypot(X-u,Y-v)+Math.max(0,Y-h+168)
   for(const p of units.length?units:s.points){
    const left=Math.abs(X-p.x)-half
    if(left<(p.rx||32)+9&&Y>p.y-(p.ry||32)-64*scale&&Y<p.y+(p.ry||32)+85*scale)score+=500
    if(left<58&&Y>p.y+(p.ry||32)-45*scale&&Y<p.y+(p.ry||32)+160*scale)score+=160
   }
   return {X,Y,score}
  })
 })
 let best=Infinity
 for(const l of spots[0])for(const r of spots[1]){
  const overlap=Math.abs(l.X-r.X)<half*2+8&&Math.abs(l.Y-r.Y)<145*scale
  const score=l.score+r.score+(overlap?3000:0)
  if(score<best){best=score;cards=[[l.X,l.Y],[r.X,r.Y]]}
 }
 let old=g;g=c;trayMaterial=true
 try{
 for(let i of [0,1]){
 let {x,y}=s.points[i],color=colors[i],lose=won===1-i
 let [X,Y]=cards[i],kick=hit>=0&&hit<155?Math.sin(hit*.19)*(1-hit/155)*(lose?7:2):0
 let art=s.arts?.[i]
 if(lose){
  const [ox,oy]=recoilOffset(s.points[1-i],s.points[i],t)
  x+=ox;y+=oy
 }
 banner(c,x,y,i,color,t,lose,art)
 c.save();c.translate(x,y)
 c.shadowColor='#110c09';c.shadowBlur=4;c.strokeStyle=color;c.lineWidth=3
 c.beginPath();c.arc(0,0,34+Math.max(0,1-t/330)*14,0,Math.PI*2);c.stroke()
 c.restore()
 c.save();c.translate(X+kick,Y);c.scale(scale,scale)
 c.shadowColor='#080509';c.shadowBlur=9
 let border=[[-119,-47],[-108,-56],[119,-56],[119,45],[108,55],[-119,55],[-119,-47]]
 let panel=c.createLinearGradient(-115,-54,104,60)
 panel.addColorStop(0,i?'#401e1b':'#1b2b37');panel.addColorStop(.61,'#161416');panel.addColorStop(1,'#0c0b10')
 path(border,color,2.5,true);c.shadowBlur=0
 c.fillStyle=panel;c.fill()
 c.strokeStyle=color;c.lineWidth=.8;c.setLineDash([2,4]);c.strokeRect(-114,-51,228,101);c.setLineDash([])
 if(art?.label&&art.label!=='交锋'){
 path([[-105,-57],[-91,-80],[86,-80],[103,-57]],'#181316',1,true)
 path([[-105,-57],[-91,-80],[86,-80],[103,-57]],color,1)
 label(art.label,0,-68,14,color,174)
 }
 if(t>=1430){
 c.fillStyle=lose?'#7f291e':won<0?'#584b45':color;c.fillRect(51,-54,64,28)
 }
 path([[-117,-24],[117,-24]],color,1)
 label(s.labels[i],-34,-40,16,color,151)
 let tag=hit>=0?(won<0?'平局':s.direct===i?'受击':lose?'败北':'胜出'):i?'乙方':'甲方'
 label(tag,83,-40,16,hit>=0&&won===i?'#191315':'#fff1c8')
 if(s.direct===i){
 label(hit<0?'未对拼':s.hits?.[i]?outcomeText(s.hits[i]):'单向受击',0,13,22,color,202)
 c.restore();continue
 }
 if(t<1492||!lose){
 let frames=r.motion??=simulate(r),frame=frames[Math.min(frames.length-1,Math.floor(t*.178))]
 for(let p of frame.slice(i*3,i*3+3).sort((a,b)=>a.z-b.z)){
 let f=clamp((t-1000)/185),px=(p.x-(i?684:216))*.31*(1-f)+(p.k-1)*45*f
 c.save();c.translate(-38+px,3+(p.y-95)*.18*(1-f)-p.z*.05*(1-f));c.scale(.56,.56)
 if(r.broken?.[i]===p.k&&t>=1100){
 let pen=c;pen.scale(.65,.65);shatter(0,0,p.n,i,clamp((t-1100)/300))
 pen.fillStyle='#ff9676';pen.font='bold 38px Georgia';pen.textAlign='center';pen.fillText('×'+p.n,0,10);pen.restore();continue
 }
 if(t>=1160&&!r.keep[i].includes(p.k))c.globalAlpha=.35
 if(t>=1160&&r.keep[i].includes(p.k)){c.shadowColor=color;c.shadowBlur=8;c.strokeStyle=color;c.lineWidth=3;c.strokeRect(-32,-32,64,64)}
 if(f===1)mineralAtRest(p);else jewel(p)
 c.restore()
 }
 }else{
 for(let j=0;j<3;j++){c.save();c.translate(-83+j*45,3);c.scale(.48,.48);shatter(0,0,r.pools[i][j],i,shock);c.restore()}
 if(hit>115)label('原骰  '+r.pools[i].map((v,j)=>r.broken?.[i]===j?'×'+v:v).join(' · '),-38,3,17,'#ffb49e')
 }
 label(t<1290?'·':r.tot[i],77,8,43,color,74)
 label(t<1120?(art?.kind||'交 锋'):equation(r,i,t<1290?730:1600),-27,39,17,'#fff0d3',173)
 if(hit>=0&&hit<240&&won>=0){c.globalAlpha=(1-hit/240)**3;path([[-122,39],[120,-24]],'#fff1b5',12*(1-hit/240))}
 c.restore()
 }
 }finally{g=old;trayMaterial=false}
 if(t>=1200&&t<1640){
 if(t<1430&&len>=175)my+=my>h/2?-33:33
 c.save();c.translate(mx,my);c.scale(scale,scale)
 path([[-62,0],[-47,-19],[47,-19],[62,0],[47,19],[-47,19],[-62,0]],'#efbb70',2,true)
 path([[-60,0],[-46,-17],[46,-17],[60,0],[46,17],[-46,17],[-60,0]],'#15121a',1,true)
 let first=(vertical?dy:dx)>=0?0:1
 if(s.direct!=null)label(t<1430?'单向':'命中',0,1,18,'#ffe4a5')
 else if(t<1430)label('VS',0,1,20,'#ffe4a5')
 else{
 label(r.tot[first],-31,0,20,colors[first],34)
 label(r.override!=null?'判':won<0?'=':won===first?'>':'<',0,1,19,'#fff')
 label(r.tot[1-first],31,0,20,colors[1-first],34)
 }
 c.restore()
 }
 // Keep the score legible between the two control panels even at the map edge.
 if(t>=1640&&!s.preview&&h>300){
 c.save();c.translate(w/2,h-65);let z=Math.min(1,(w-24)/462);c.scale(z,z)
 c.globalAlpha=clamp((t-1640)/85)
 path([[-226,0],[-207,-30],[207,-30],[226,0],[207,30],[-207,30],[-226,0]],'#c79c60',1.5,true)
 path([[-223,0],[-205,-28],[205,-28],[223,0],[205,28],[-205,28],[-223,0]],'#161115',1,true)
 for(let i of [0,1]){
 let x=i?122:-122
 label(s.labels[i]+' · '+(won<0?'平局':won===i?'胜出':s.direct===i?'受击':'失败'),x,-10,16,colors[i],155)
 label(s.hits?.[i]?outcomeText(s.hits[i]):s.arts?.[i]?.label||'交锋',x,12,15,'#fff0d3',155)
 }
 label(s.direct!=null?'命中':r.tot[0]+(r.override!=null?' 判 ':won<0?' = ':won===0?' > ':' < ')+r.tot[1],0,1,21,'#ffdfa1',88)
 c.restore()
 }
}
function stageDemo(){
 document.querySelector('main').hidden=true
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 canvas.style='position:fixed;inset:0;width:100%;height:100%;background:center/cover url(station.png);cursor:pointer'
 document.body.append(canvas)
 let time=performance.now(),rolls=[trayRoll(),trayRoll(),trayRoll()],freeze=new URLSearchParams(location.search).get('frame')
 canvas.onclick=()=>{time=performance.now();rolls=rolls.map(trayRoll);freeze=null}
 function frame(){
 let w=innerWidth,h=innerHeight,d=devicePixelRatio
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
 ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h)
 ctx.fillStyle='#0e09163d';ctx.fillRect(0,0,w,h)
 let elapsed=freeze===null?(performance.now()-time)%7900:Number(freeze),j=Math.min(2,Math.floor(elapsed/2400))
 let pos=[[.34,.39],[.36,.68],[.49,.77],[.66,.56],[.6,.28],[.53,.46]].map(([x,y])=>({x:x*w,y:y*h}))
 for(let [i,p] of pos.entries()){
 ctx.save();ctx.globalAlpha=[j,j+3].includes(i)?1:.55;ctx.beginPath();ctx.arc(p.x,p.y,30,0,Math.PI*2);ctx.lineWidth=5;ctx.strokeStyle='#1a1010';ctx.stroke();ctx.clip();portrait(ctx,i,p.x-30,p.y-30,60);ctx.restore()
 }
 let ids=[j,j+3]
 drawEncounter(ctx,{theme:['婚礼','聚巢','余烬'][j],arts:[[{label:'持握雷霆',motif:'雷霆'},{label:'拦截',motif:'墨迹'}],[{label:'余音',motif:'余音'},{label:'交锋',motif:'蝶翼'}],[{label:'临时仪轨',motif:'烛火'},{label:'交锋',motif:'素描'}]][j],points:ids.map(i=>pos[i]),labels:ids.map(i=>people[i].name),arrows:true,dir:['both','a','b'][j],roll:rolls[j]},elapsed-2400*j,w,h)
 ctx.textAlign='center';ctx.fillStyle='#171111ed';ctx.fillRect(w/2-145,h-53,290,36)
 ctx.fillStyle='#ffe7b3';ctx.font='16px SimSun';ctx.fillText('地图演示　0'+(j+1)+' / 03　·　点击重新投掷',w/2,h-30)
 requestAnimationFrame(frame)
 }
 frame()
}
if(window.parent===window&&new URLSearchParams(location.search).has('stage'))stageDemo()

// The standalone team view reuses the same cast payload as an Owlbear client.
function rehearsalStage(token,enabled){
 let surface,frame,overlay,panel,skyCanvas,skyFrame,sky
 function climate(value){
 sky=value;cancelAnimationFrame(skyFrame);skyCanvas?.remove();if(!value)return
 skyCanvas=document.createElement('canvas');skyCanvas.className='deskSky';document.body.append(skyCanvas)
 let pen=skyCanvas.getContext('2d'),last=0
 function draw(t){if(t-last>39){last=t;if(skyCanvas.width!==innerWidth||skyCanvas.height!==innerHeight){skyCanvas.width=innerWidth;skyCanvas.height=innerHeight}pen.clearRect(0,0,innerWidth,innerHeight);paintVillage(pen,innerWidth,innerHeight,value,t);paintFront(pen,innerWidth,innerHeight,value.front,t);if(value.show)stageTitle(pen,innerWidth,innerHeight,value.show)}skyFrame=requestAnimationFrame(draw)}
 skyFrame=requestAnimationFrame(draw)
 }
 function stop(){
 cancelAnimationFrame(frame);overlay?.remove();overlay=null
 }
 function play(data){
 stop()
 overlay=document.createElement('section');overlay.className='rehearsal'
 surface=document.createElement('canvas')
 panel=document.createElement('div')
 for(let id of ['hold','skipFilm']){
 let button=document.createElement('button')
 button.textContent=document.getElementById(id).textContent
 button.onclick=()=>{let source=document.getElementById(id);source.click();button.textContent=source.textContent}
 panel.append(button)
 }
 overlay.append(surface,panel);document.body.append(overlay)
 const ctx=surface.getContext('2d'),roll=reviewedRoll(data.pools,data.mods,data.broken,data.override)
 function draw(){
 let w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,2)
 if(surface.width!==Math.round(w*d)||surface.height!==Math.round(h*d)){surface.width=Math.round(w*d);surface.height=Math.round(h*d)}
 ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h)
 const age=Date.now()-data.start,small=w<820
 if(data.replay&&age>2500){stop();return}
 let points=[{x:w*(small?.46:.34),y:h*(small?.32:.44)},{x:w*(small?.54:.66),y:h*(small?.69:.56)}]
 points.forEach(({x,y},i)=>{
 ctx.save();ctx.beginPath();ctx.arc(x,y,31,0,2*Math.PI);ctx.clip();portrait(ctx,token(data.ids[i]).index,x-31,y-31,62);ctx.restore()
 })
 drawEncounter(ctx,{...data,points,arrows:enabled(),roll},age,w,h)
 frame=requestAnimationFrame(draw)
 }
 draw()
 }
 return {open:async()=>{},play,stop,climate}
}

function villagePreview(){
 document.querySelector('main').hidden=true
 const film=document.createElement('canvas'),c=film.getContext('2d')
 film.style='position:fixed;inset:0;width:100%;height:100%;background:center/cover url(station.png)'
 let bar=document.createElement('div')
 bar.className='skyTools'
 document.body.append(film,bar)
 let sky,roll,start=0,preview=true,last=0
 function btn(name,cb){let b=document.createElement('button');b.textContent=name;b.onclick=cb;bar.append(b);return b}
 let badge=document.createElement('b');badge.textContent='病 村　/　舞台';bar.append(badge)
 for(let [name,layers] of Object.entries(villagePresets)){
 let b=btn(name,()=>{
 sky={preset:name,layers,speed:1}
 for(let n of bar.querySelectorAll('button'))n.classList.toggle('skyOn',b===n)
 })
 if(!sky)b.click()
 }
 btn('停景',()=>{sky=null;bar.querySelector('.skyOn')?.classList.remove('skyOn')})
 btn('切换指向',()=>{preview=!preview})
 btn('拼点',()=>{start=performance.now();roll=trayRoll()})
 function tick(t){
 requestAnimationFrame(tick)
 if(!roll&&t-last<35)return
 last=t
 let w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,1.5)
 if(film.width!==Math.round(w*d)||film.height!==Math.round(h*d)){film.width=Math.round(w*d);film.height=Math.round(h*d)}
 c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h)
 let points=[{x:w*.34,y:h*.42},{x:w*.66,y:h*.57}]
 for(let [i,p] of points.entries()){
 c.save();c.beginPath();c.arc(p.x,p.y,30,0,7);c.strokeStyle=i?'#e6784f':'#ffd383';c.lineWidth=3;c.stroke();c.clip();portrait(c,i*3,p.x-30,p.y-30,60);c.restore()
 }
 if(sky)paintVillage(c,w,h,sky,t)
 if(roll&&t-start>2290){roll=null;preview=false}
 if(roll||preview)drawEncounter(c,{points,arrows:true,dir:'both',labels:[people[0].name,people[3].name],preview:!roll,roll:roll||{win:-1}},roll?t-start:400,w,h)
 }
 requestAnimationFrame(tick)
}
if(window.parent===window&&new URLSearchParams(location.search).has('village'))villagePreview()


// A scene cue publishes only explicitly public fields, never the DM's running sheet.
const showKey='cn.westmarch/show1'
const soundscapes=['静默','夜风','细雨','炉火']
function noiseLoop(ac,kind){
 const hz=24000,n=hz*8,buf=ac.createBuffer(1,n,hz),a=buf.getChannelData(0)
 let seed=111,p=0,fall=0
 for(let i=0;i<n;i++){
 seed=(Math.imul(1664525,seed)+1013904223)>>>0
 let r=seed/2147483648-1
 p=p*.97+r*.03
 fall=Math.abs(r)>.9992?1:fall*.986
 let v=kind===1?p*(.48+.18*Math.sin(i/n*Math.PI*4)):kind===2?r*.056+p*.18+fall*.053*Math.sin(i*.42):p*.38+fall*.17*r
 a[i]=v*Math.min(1,i/580,(n-1-i)/580)
 }
 return buf
}
// Keep the most recent layout per canvas. The stage repaints at animation speed.
const captionLayoutCache=new WeakMap()
function captionLayout(ctx,text,width,font){
 const cached=captionLayoutCache.get(ctx)
 if(cached?.text===text&&cached.width===width&&cached.font===font)return cached.lines
 ctx.font=font
 const units=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter('zh',{granularity:'grapheme'}).segment(text),s=>s.segment):Array.from(text)
 const lines=[]
 let line=''
 for(const ch of units){
  if(ch==='\n'){lines.push(line);line='';continue}
  if(line&&ctx.measureText(line+ch).width>width){
   let cut=line.length
   const space=line.lastIndexOf(' ')
   if(space>=line.length*.5&&/[a-z0-9]/i.test(ch))cut=space+1
   else if(/^[，。！？、：；）》」』…]/.test(ch)||/[（《「『]$/.test(line)){
    const last=Array.from(line).at(-1)
    if(last.length<line.length&&/^[\u3000-\u9fff\uff00-\uffef]$/.test(last))cut-=last.length
   }
   lines.push(line.slice(0,cut).trimEnd())
   line=line.slice(cut)
  }
  if(line||ch.trim())line+=ch
 }
 if(line)lines.push(line)
 captionLayoutCache.set(ctx,{text,width,font,lines})
 return lines
}
function stageTitle(ctx,w,h,info,point){
 const age=Date.now()-info.start
 if(info.effect){
 if(age>=0&&age<1700){let p=point||{x:w*.5,y:h*.5};let q={x:p.x+w*.25,y:p.y-h*.22};paintImpact(ctx,p,info.effect,age-230);traceArt(ctx,p,q,{motif:info.effect},age+200,'#ffd67a')}
 if(info.onlyEffect)return
 }
 const span=info.persist?Infinity:info.span||7500
 if(age<0||age>span||(!info.caption&&!info.name))return
 let k=clamp(age/420)*clamp((span-age)/880),accent='#efc679'
 ctx.save();ctx.globalAlpha=k
 if(point&&Number.isFinite(point.x)&&Number.isFinite(point.y)){
 ctx.save();ctx.translate(point.x,point.y)
 let r=46+25*(1-k)
 ctx.strokeStyle=accent;ctx.lineWidth=2;ctx.shadowColor='#e3a254';ctx.shadowBlur=9
 for(let j=0;j<4;j++){ctx.rotate(Math.PI/2);ctx.beginPath();ctx.arc(0,0,r,.13,1.43);ctx.stroke()}
 ctx.restore()
 }
 const width=Math.max(60,Math.min(w-22,580)),limit=width*.8
 const font=info.name?'16px SimSun,serif':'bold 21px Georgia,SimSun,serif'
 const rows=captionLayout(ctx,info.caption||'',limit,font),lineHeight=info.name?21:26
 const body=(info.name?27:0)+rows.length*lineHeight,half=Math.max(41,body/2+10)
 ctx.translate(w/2,Math.max(half+8,76,h*.16))
 let fade=ctx.createLinearGradient(-width/2,0,width/2,0)
 for(let [v,col] of [[0,'#0c0b1000'],[.14,'#151116ed'],[.86,'#151116ed'],[1,'#0c0b1000']])fade.addColorStop(v,col)
 ctx.fillStyle=fade;ctx.fillRect(-width/2,-half,width,half*2)
 ctx.fillStyle=accent
 for(let y of [1-half,half-2])ctx.fillRect(-width*.36,y,width*.72,1)
 ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.font='bold 22px Georgia,SimSun,serif'
 if(info.name){ctx.fillText(info.name,0,13.5-body/2,limit);ctx.fillStyle='#f7eada'}
 ctx.font=font
 rows.forEach((line,i)=>ctx.fillText(line,0,(info.name?27:0)+(i+.5)*lineHeight-body/2,limit))
 ctx.restore()
}
function showDesk({initial=0,planning=false,owner,actors,title,box,act,field,run,current}){
 const area=box('导演台　/　病村')
 area.dataset.preserveMusic='1'
 const store='wm:cue-sheet/'+owner
 let external=[]
 try{external=JSON.parse(localStorage.getItem('wm:music-library/'+owner)||'[]').filter(v=>typeof v.title==='string'&&typeof v.url==='string'&&v.url.startsWith('https://'))}catch{}
 let presets=Object.keys(villagePresets),slots=presets.map((preset,i)=>({name:preset,preset,slot:[0,1,2,2,3][i],bed:[1,2,3,1,3][i],caption:'',actor:'',memo:''}))
 try{let custom=JSON.parse(localStorage.getItem(store)||'[]');if(Array.isArray(custom)&&custom.length)slots=custom}catch{}
 const sheet=document.createElement('section');sheet.className='showDesk';area.append(sheet)
 sheet.innerHTML='<div class="marquee"></div><div class="stops"></div><div class="publicFrame"><canvas width="720" height="182"></canvas><div class="publicFields"></div></div><details><summary>场次名称与私人提词 · 仅本机</summary><input maxlength="30" placeholder="本地场次名称"><textarea maxlength="800" placeholder="仅主持人可见的出场提示、对白或转场条件"></textarea></details><div class="showButtons"></div><p class="cueNotice"></p>'
 const get=q=>sheet.querySelector(q),fields=get('.publicFields'),preview=get('canvas'),ctx=preview.getContext('2d')
 const preset=field(fields,'舞台',[...presets,'无动效']),song=field(fields,'音乐',[['-1','无配乐'],...stationCues.map((v,j)=>[String(j),v[0]]),...external.map((v,j)=>['link'+j,'外链 · '+v.title])]),bed=field(fields,'环境声',soundscapes.map((v,i)=>[String(i),v])),who=field(fields,'登场',[['','无人物'],...actors])
 const effect=field(fields,'开场特效',[['','无特效'],...['雷霆','余音','墨迹','烛火','蝶翼'].map(v=>[v,v])])
 let linkNote=document.createElement('p');linkNote.className='cueNotice';fields.append(linkNote)
 function link(){
 return song.value.startsWith('link')?external[Number(song.value.slice(4))]:null
 }
 song.onchange=()=>{linkNote.textContent=link()?'全桌可见音源　'+link().url:''}
 let caption=document.createElement('input');caption.maxLength=44;caption.placeholder='全桌字幕 · 留空不显示';fields.append(caption)
 let name=get('details input'),memo=get('textarea'),status=get('.cueNotice'),nav=get('.stops'),buttons=get('.showButtons'),slot=0
 function collect(){
 slots[slot]={front:slots[slot]?.front,effect:effect.value,layers:slots[slot]?.preset===preset.value?slots[slot].layers:undefined,name:name.value.trim()||'场次 '+(slot+1),preset:preset.value,slot:link()?-1:+song.value,link:link()?.url||'',bed:+bed.value,actor:who.value,caption:caption.value.trim(),memo:memo.value}
 }
 function save(){
 collect()
 try{localStorage.setItem(store,JSON.stringify(slots));status.textContent='已保存到本机';return true}catch{status.textContent='浏览器无法保存场次';return false}
 }
 function tabs(){
 nav.replaceChildren()
 slots.forEach((v,j)=>{
 let btn=act(String(j+1).padStart(2,'0')+'　'+v.name,()=>{if(save())select(j)})
 btn.classList.toggle('current',j===slot);nav.append(btn)
 })
 }
 function select(j){
 slot=j;let v=slots[j]
 effect.value=v.effect||'';name.value=v.name;preset.value=v.preset;song.value=v.slot;if(v.link&&external.some(x=>x.url===v.link))song.value='link'+external.findIndex(x=>x.url===v.link);song.onchange();bed.value=v.bed;who.value=v.actor;caption.value=v.caption;memo.value=v.memo
 status.textContent=v.link&&!link()?'原曲已从曲库移除，请重新选择。':v.actor&&!who.value?'原登场棋子不在场，已取消选择。':'只有舞台、音乐、环境声、特效、人物和字幕会发给全桌。'
 get('.marquee').textContent=planning?'配置 · 保存后从表现层开演':current()?'舞台进行中　·　'+current().preset:'候场　/　选择场次后点开演'
 tabs()
 }
 select(slots[initial]?initial:0)
 let last=0
 function frame(t){
 if(!sheet.isConnected||!sheet.closest('dialog')?.open)return
 if(t-last>55){
 last=t;ctx.clearRect(0,0,720,182)
 let layers=slots[slot]?.preset===preset.value&&slots[slot].layers||villagePresets[preset.value]
 if(layers)paintVillage(ctx,720,182,{layers,speed:1},t)
 paintFront(ctx,720,182,skyConfig(slots[slot]?.front),t)
 ctx.save();ctx.translate(0,14)
 stageTitle(ctx,720,182,{start:Date.now()-1100,effect:effect.value,caption:caption.value,name:who.value?title(who.value):''});ctx.restore()
 }
 requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
 let busy=false
 async function fire(clear){
 if(busy)return
 if(!clear&&!save())return
 let v=slots[slot];busy=true
 status.textContent='正在切换…';sheet.querySelectorAll('button,select,input,textarea').forEach(n=>n.disabled=true)
 try{
 let source=link();await run(clear?null:{front:v.front,effect:v.effect,layers:v.layers,preset:v.preset,slot:v.slot,bed:v.bed,actor:v.actor,caption:v.caption,source:source?{title:source.title,url:source.url}:null})
 get('.marquee').textContent=clear?'已收场':'舞台进行中　·　'+v.name
 status.textContent=clear?'已停止配乐和环境声，恢复原场景。':'已开演　·　'+v.name
 tabs()
 }catch(e){status.textContent='切换未完成，检查连接后重试 · '+(e.message||e)}finally{busy=false;sheet.querySelectorAll('button,select,input,textarea').forEach(n=>n.disabled=false)}
 }
 buttons.append(act('保存',()=>{if(save())tabs()}),act('新增',()=>{if(!save())return;slots.push({...slots[slot],name:'新场次',caption:'',memo:'',actor:''});select(slots.length-1);save()}),act('下一场',()=>{if(save())select((slot+1)%slots.length)}))
 if(!planning)buttons.append(act('开演',()=>fire(false)),act('收场',()=>fire(true)))
}


// Four original looping cues. Render on demand without downloads.
const stationCues=[
 ['村口暮霭','低弦 · 慢行',64,[38,34,41,36],[62,0,69,65,0,64,57,0,60,65,0,64,57,0,53,0]],
 ['干花笔记','钟琴 · 回忆',72,[41,36,38,34],[69,72,76,0,67,64,60,0,65,69,72,74,69,65,62,0]],
 ['五界分株礼','脉冲 · 祭典',100,[38,39,34,33],[62,57,63,0,62,0,69,65,58,53,62,0,57,58,64,61]],
 ['祭典之后','余音 · 休止',55,[38,41,36,33],[74,0,69,0,65,64,0,60,67,0,64,0,57,0,61,0]]
]
function stationBuffer(ac,index){
 let [,,bpm,roots,notes]=stationCues[index],hz=24000,beat=60/bpm,size=Math.round(16*beat*hz)
 let buffer=ac.createBuffer(2,size,hz),L=buffer.getChannelData(0),R=buffer.getChannelData(1)
 function tone(at,note,length,power,pan,voice){
 let omega=2*Math.PI*440*2**((note-69)/12),start=Math.round(at*beat*hz),life=length*beat,N=Math.floor(hz*life)
 for(let i=0;i<N;i++){
 let t=i/hz,a=omega*t,k=(i+start)%size
 let amp=voice===0?Math.sin(Math.PI*t/life)**2:Math.min(1,t/.012)*Math.exp(-5*t/life)*Math.min(1,(life-t)*22)
 let wave=voice===2?Math.sin(a+10*(1-Math.exp(-23*t))):voice===1?Math.sin(a)+.36*Math.sin(2.006*a)+.17*Math.sin(4.11*a):Math.sin(a+.11*Math.sin(18*t))+.38*Math.sin(2*a)+.23*Math.sin(3.003*a)
 let value=wave*amp*power
 L[k]+=value*(1-pan);R[k]+=value*(1+pan)
 }
 }
 roots.forEach((r,i)=>{tone(4*i,r,5.7,.19,-.12,0);tone(4*i+.16,r+7,4.9,.1,.25,0);tone(4*i+1,r+12,3.2,.072,-.27,0)})
 notes.forEach((n,i)=>{
 if(n){tone(i,n,2.6,.166,i%2?.24:-.24,1);tone(i+.72,n,2,.046,i%2?-.43:.43,1)}
 if(index===2){tone(i,29,.88,i%2?.13:.25,0,2);tone(i+.54,roots[i>>2]+12,.66,.10,.1,1)}
 })
 return buffer
}
function conductor({obr,host,inBattle=()=>true,box,act,root,owner}){
 const key='cn.westmarch/score1'
 let ac,bus,source,player,track,enabled=false,level=.34,session=0,playingId='',localUrl='',permit='',message='',cache=new Map()
 try{let v=localStorage.getItem('wm:gain');if(v!==null&&Number.isFinite(+v))level=clamp(+v)}catch{}
 let bed=0,bedSource=null,bedVolume=.5,bedBus
 function setBed(value){
 if(bed===value&&!!bedSource===!!(enabled&&value))return
 bed=value
 if(bedSource){bedSource.stop();bedSource.disconnect();bedSource=null}
 if(!bed||!enabled||!ac)return
 bedBus??=ac.createGain();bedBus.disconnect();bedBus.connect(bus);bedBus.gain.value=bedVolume
 bedSource=ac.createBufferSource();bedSource.buffer=noiseLoop(ac,bed);bedSource.loop=true;bedSource.connect(bedBus);bedSource.start()
 }
 function status(){
 let title=track?.title||(bed?soundscapes[bed]:'尚未选曲'),mode=!track&&!bed?'待机':!track?(enabled?'环境声':'本机静音'):track.paused?'暂停':!enabled?'本机静音':message||'播放中'
 for(let el of root.querySelectorAll('[data-song]'))el.textContent=title+'　·　'+mode
 let hear=root.querySelector('#listenScore')
 if(hear)hear.textContent=enabled?'本机静音':'开启收听'
 let toggle=root.querySelector('#scorePause')
 if(toggle){toggle.textContent=track?.paused?'继续':'暂停';toggle.disabled=!track}
 let end=root.querySelector('#scoreEnd');if(end)end.disabled=!track
 }
 function silence(){
 playingId=''
 if(source){let old=source;source=null;try{old.stop();old.disconnect()}catch{}}
 if(player){player.pause();player.removeAttribute('src');player.load();player=null}
 }
 function elapsed(x){return Math.max(0,x.offset+(x.paused?0:(Date.now()-x.start)/1000))}
 function play(){
 let x=track
 if(!enabled||!x||x.paused){silence();status();return}
 if(playingId===x.id)return
 silence();message='';playingId=x.id
 if(x.kind==='cue'){
 let buf=cache.get(x.slot)
 if(!buf){buf=stationBuffer(ac,x.slot);cache.set(x.slot,buf)}
 source=ac.createBufferSource();source.buffer=buf;source.loop=true;source.connect(bus);source.start(0,elapsed(x)%buf.duration)
 }else{
 if(x.kind==='web'&&permit!==x.url){message='待同意外链';playingId='';status();return}
 let el=player=new Audio();el.loop=true;el.volume=level;el.preload='auto';el.setAttribute('referrerpolicy','no-referrer')
 el.onloadedmetadata=()=>{if(player===el&&Number.isFinite(el.duration)&&el.duration>0)el.currentTime=elapsed(x)%el.duration}
 el.onerror=()=>{if(player===el){message='文件或链接无法播放';playingId='';status()}}
 el.src=x.kind==='file'?localUrl:x.url
 el.play().catch(()=>{if(player===el){message='播放失败，请重新授权';playingId='';status()}})
 }
 status()
 }
 async function unlock(){
 ac??=new AudioContext()
 if(!bus){bus=ac.createGain();bus.gain.value=level;bus.connect(ac.destination)}
 await ac.resume();enabled=true;setBed(bed);if(track&&!source&&!player)play()
 }
 function take(x){
 if(x?.id&&track?.id===x.id)return
 track=x;play()
 }
 function receive(meta){
 if(!meta||!Object.hasOwn(meta,key))return
 let x=meta[key]
 if(x===null||x?.kind==='stop'){if(track?.kind!=='file')take(null);return}
 if(!x||typeof x.id!=='string'||typeof x.title!=='string'||x.title.length>60||!Number.isFinite(x.start)||!Number.isFinite(x.offset)||typeof x.paused!=='boolean')return
 if(x.kind==='cue'&&Number.isInteger(x.slot)&&stationCues[x.slot]||x.kind==='web'&&validLink(x.url))take({kind:x.kind,id:x.id,slot:x.slot,title:x.title,paused:x.paused,start:x.start,offset:x.offset,url:x.kind==='web'?x.url:undefined})
 }
 function validLink(url){
 try{let u=new URL(url);return typeof url==='string'&&url.length<1500&&u.protocol==='https:'&&!u.username&&!u.password}catch{return false}
 }
 async function send(data,extras={}){
 if(!host())throw Error('仅主持人可以播放')
 if(!inBattle()&&data.kind!=='stop'&&!extras[showKey])throw Error('请先在演出席开战')
 let era=session
 let x={...data,id:crypto.randomUUID(),start:Date.now(),offset:data.offset||0,paused:!!data.paused}
 if(x.kind!=='web')delete x.url
 if(obr&&x.kind!=='file'){
 if(await obr.player.getRole()!=='GM'||era!==session)throw Error('仅当前场景主持人可以控制音乐')
 await obr.scene.setMetadata({[key]:x,...extras})
 }
 if(era!==session)throw Error('场景已切换');take(x.kind==='stop'?null:x)
 }
 function open(){
 let area=box(host()?'留声机 · 主持人':'留声机 · 收听')
 area.dataset.preserveMusic='1'
 let deck=document.createElement('section');deck.className='deck'
 deck.innerHTML='<div class="record"><i></i><b data-song></b></div><div class="transport"></div><label>本机音量 <input type="range" min="0" max="100"><output></output></label><p class="feedback"></p>'
 area.append(deck)
 let feedback=deck.querySelector('.feedback'),controls=deck.querySelector('.transport')
 function button(name,run,id){
 let b=act(name,async()=>{b.disabled=true;feedback.textContent=''
 try{await run()}catch(e){feedback.textContent=e.message||'操作失败'}finally{b.disabled=false;status()}})
 if(id)b.id=id
 return b
 }
 let listen=button('开启收听',async()=>{
 if(enabled){enabled=false;setBed(bed);silence();status();return}
 await unlock();play()
 },'listenScore')
 controls.append(listen)
 let gain=deck.querySelector('input');gain.value=Math.round(level*100)
 gain.oninput=()=>{level=gain.value/100;deck.querySelector('output').textContent=gain.value+'%';if(bus)bus.gain.setTargetAtTime(level,ac.currentTime,.03);if(player)player.volume=level;try{localStorage.setItem('wm:gain',gain.value)}catch{}}
 gain.oninput()
 let mix=document.createElement('label')
 mix.innerHTML='环境声 <input type="range" min="0" max="100"><output></output>'
 let volume=mix.querySelector('input')
 volume.value=bedVolume*100
 volume.oninput=()=>{bedVolume=volume.value/100;mix.querySelector('output').textContent=volume.value+'%';if(bedBus)bedBus.gain.setTargetAtTime(bedVolume,ac.currentTime,.03)}
 volume.oninput();feedback.before(mix)
 if(host()){
 controls.append(button('暂停',async()=>{if(track){let hold=track;if(hold.paused)await unlock();await send({...hold,offset:elapsed(hold),paused:!hold.paused})}},'scorePause'),button('停止',()=>track?.kind==='file'?take(null):send({kind:'stop'}),'scoreEnd'))
 let hints=document.createElement('p');hints.textContent=obr?'选曲即全桌切换，已开启收听的玩家跟随播放。音量只影响本机。':'单机试听 · 不发送房间消息'
 deck.append(hints)
 let grid=document.createElement('div');grid.className='cueList';deck.append(grid)
 stationCues.forEach(([title,subtitle],slot)=>{
 let b=button('0'+(slot+1)+'　'+title,async()=>{await unlock();await send({kind:'cue',title,slot})})
 let sub=document.createElement('small');sub.textContent=subtitle;b.append(sub);grid.append(b)
 })
 let url=document.createElement('input');url.type='url';url.placeholder='公开 HTTPS 音频直链';url.maxLength=1499
 let name=document.createElement('input');name.placeholder='曲名';name.maxLength=60
 let tip=document.createElement('p');tip.textContent='直链会写入场景，所有成员可见。只用有分享权限的公开地址，无需登录或密钥。'
 deck.append(tip,name,url,button('播放公开直链',async()=>{
 let link=url.value.trim()
 if(!validLink(link))throw Error('请输入有效的 HTTPS 音频直链')
 await unlock();permit=link;await send({kind:'web',title:name.value.trim()||'外部曲目',url:link})
 }))
 let list=document.createElement('div'),library=[],store='wm:music-library/'+owner()
 list.className='songShelf'
 try{library=JSON.parse(localStorage.getItem(store)||'[]').filter(t=>typeof t.title==='string'&&validLink(t.url))}catch{}
 function showLibrary(){
 list.replaceChildren()
 for(let t of library){
 let line=document.createElement('div')
 let song=button('▷　'+t.title,async()=>{
 await unlock();permit=t.url;await send({kind:'web',title:t.title,url:t.url})
 })
 song.title=t.url
 line.append(song,button('移除',()=>{library=library.filter(v=>v!==t);saveLibrary()}))
 list.append(line)
 }
 }
 function saveLibrary(){
 localStorage.setItem(store,JSON.stringify(library));showLibrary()
 }
 deck.append(button('加入本机曲库',()=>{
 let link=url.value.trim()
 if(!validLink(link))throw Error('请先填写 HTTPS 音频直链')
 library=[{title:name.value.trim()||new URL(link).hostname,url:link},...library.filter(t=>t.url!==link)]
 saveLibrary();feedback.textContent='已保存在本机，点击曲名播放'
 }),list)
 showLibrary()
 let file=document.createElement('input');file.type='file';file.accept='audio/*'
 let local=document.createElement('p');local.textContent='本机音频 · 仅自己试听，不上传。请先停止全桌曲目。'
 deck.append(local,file,button('试听文件',async()=>{
 if(track&&track.kind!=='file')throw Error('请先停止当前全桌曲目')
 let f=file.files[0];if(!f)throw Error('请先选择音频文件')
 await unlock();if(localUrl)URL.revokeObjectURL(localUrl);localUrl=URL.createObjectURL(f)
 await send({kind:'file',title:f.name.slice(0,60)})
 }))
 }else{
 let tip=document.createElement('p');tip.textContent='曲目和进度由主持人控制。开启收听后可随时在本机静音，外部音源需逐条同意。'
 deck.append(tip)
 }
 let auth=document.createElement('div');auth.className='approveLink';deck.append(auth)
 function inspectURL(){
 auth.replaceChildren()
 let link=track?.url
 if(track?.kind==='web'&&link!==permit){
 let line=document.createElement('p');line.textContent='播放将访问 '+new URL(link).hostname+'　'+link
 auth.append(line,button('允许并收听这条链接',async()=>{if(track?.url!==link)return;await unlock();permit=link;play();inspectURL()}))
 }
 }
 deck.refreshURL=inspectURL;inspectURL();status()
 }
 function reset(){
 session++;setBed(0);track=null;permit='';silence()
 if(localUrl)URL.revokeObjectURL(localUrl);localUrl='';status()
 }
 window.addEventListener('pagehide',reset)
 function sting(i,local){
 if(!enabled&&!local)return
 if(!enabled){unlock().then(()=>sting(i,false)).catch(()=>{});return}
 const tones=[
 [[554,0,.95],[831,.018,.52],[1108,.06,.38],[659,.21,1.05]],
 [[1600,0,.025],[280,.015,.07],[900,.075,.05]],
 Array.from({length:12},(_,j)=>[640+(j*797)%3000,j*.014,.06+j*.013]),
 [[55,0,1.4],[82,.05,1.2],[110,.1,.85]],
 [[220,0,.65],[330,.12,.55],[440,.24,.5],[660,.4,.45]]
 ][i]
 if(!tones)return
 for(let [hz,delay,duration] of tones){
 const t=ac.currentTime+delay,osc=ac.createOscillator(),gain=ac.createGain()
 osc.type=i===1||i===2?'triangle':'sine';osc.frequency.setValueAtTime(hz,t)
 if(i===4||i===2)osc.frequency.exponentialRampToValueAtTime(hz*(i===4?2:.53),t+duration)
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(i===2?.07:.14,t+Math.min(duration*.25,.012))
 gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
 osc.connect(gain);gain.connect(bus);osc.start(t);osc.stop(t+duration+.01)
 }
 }
 return {sting,open,reset,setBed,current:()=>({title:track?.title||'',paused:!!track?.paused}),
 async manual(op,id,link){
 if(!host())throw Error('仅主持人可控制音乐')
 if(op==='stop')return track?.kind==='file'?take(null):send({kind:'stop'})
 if(op==='pause'){
 if(!track)throw Error('当前没有播放曲目')
 let hold=track;if(hold.paused)unlock().catch(()=>{})
 return send({...hold,offset:elapsed(hold),paused:!hold.paused})
 }
 unlock().catch(()=>{})
 if(link&&validLink(link.url)){permit=link.url;return send({kind:'web',url:link.url,title:link.title.slice(0,60)})}
 let slot=Number(id);if(!stationCues[slot])throw Error('请重新选择曲目')
 return send({kind:'cue',slot,title:stationCues[slot][0]})
 },async perform(show,keep=false){
 if(!host())throw Error('仅主持人可开演')
 let era=session,link=show?.source
 if(link&&!validLink(link.url))throw Error('无效的公开音源')
 if(show&&(link||show.slot>=0||show.bed))unlock().catch(()=>{})
 if(keep){
 if(obr){
 if(await obr.player.getRole()!=='GM'||era!==session)throw Error('请检查主持人权限')
 await obr.scene.setMetadata({[showKey]:show})
 }
 return
 }
 if(era!==session)throw Error('场景已切换')
 if(link)permit=link.url
 let x=link?{kind:'web',url:link.url,title:link.title.slice(0,60)}:show&&show.slot>=0?{kind:'cue',slot:show.slot,title:stationCues[show.slot][0]}:{kind:'stop'}
 let visible=show?{...show}:null;if(visible)delete visible.source
 await send(x,{[showKey]:visible})
 },receive:meta=>{receive(meta);root.querySelector('.deck')?.refreshURL?.()},status}
}

// Local GM library. Only explicitly placed pieces and public unit fields leave the desk.
function monsterRows(input){
 const list=Array.isArray(input)?input:input?.monsters
 if(!Array.isArray(list)||!list.length||list.length>200)throw Error('需要 1–200 个模板的 JSON 数组')
 const names=new Set()
 return list.map((v,i)=>{
  const fail=k=>{throw Error('第 '+(i+1)+' 项 · '+k)}
  const text=(k,max)=>{
   const s=v?.[k]??''
   if(typeof s!=='string'||s.length>max)fail(k+' 应为不超过 '+max+' 字的文本')
   return s.trim()
  }
  const name=text('name',18),mod=v?.mod??0,durability=text('durability',48)
  if(!name||names.has(name))fail('名称为空或重复')
  names.add(name)
  if(!Number.isInteger(mod)||Math.abs(mod)>99)fail('拼点加值须为 -99 到 99 的整数')
  if(durability&&!readDurability(durability))fail('耐久格式示例 6/6 或 3｜3')
  return {name,mod,durability,art:text('art',128),skill:text('skill',360),fx:text('fx',160)}
 })
}
// Accept UTF-8 CSV and clipboard TSV. Quoted newlines are part of a single cell.
function parseMonsterText(raw){
 const text=raw.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')
 if(!text.trim())throw Error('请粘贴表格或选择文件')
 if(/^\s*[\[{]/.test(text)){
  let data
  try{data=JSON.parse(text)}catch{throw Error('JSON 格式不完整，请检查括号和引号')}
  return monsterRows(data)
 }
 const sep=text.split('\n',1)[0].includes('\t')?'\t':','
 const rows=[]
 let field='',line=[],quoted=false,closed=false
 for(let i=0;i<=text.length;i++){
  const c=i===text.length?'\n':text[i]
  if(quoted){
   if(c!=='"')field+=c
   else if(text[i+1]==='"'){field+='"';i++}
   else{quoted=false;closed=true}
  }else if(c===sep||c==='\n'){
   line.push(field.trim());field='';closed=false
   if(line.length>60)throw Error('列数过多，请只复制怪物属性列')
   if(c==='\n'){
    if(line.some(Boolean))rows.push(line)
    if(rows.length>201)throw Error('一次最多导入 200 项')
    line=[]
   }
  }else if(closed){
   if(c.trim())throw Error('第 '+(rows.length+1)+' 行 · 引号后应为分隔符')
  }else if(!field&&c==='"')quoted=true
  else field+=c
 }
 if(quoted)throw Error('第 '+(rows.length+1)+' 行 · 引号未闭合')
 const labels=new Map([['名称','name'],['怪物名称','name'],['拼点加值','mod'],['加值','mod'],['耐久','durability'],['公开能力','skill'],['能力','skill'],['公开效果','fx'],['效果','fx']])
 const keys=(rows.shift()||[]).map(v=>labels.get(v)||v.toLowerCase())
 if(!keys.includes('name'))throw Error('首行需要「名称」或 name 列')
 const extra=keys.filter(k=>!['name','mod','durability','skill','fx'].includes(k))
 if(extra.length)throw Error('无法识别表头，请移除多余列或修改列名 · '+extra.join('、'))
 if(new Set(keys).size!==keys.length)throw Error('存在重复属性列')
 if(!rows.length)throw Error('表头下没有怪物数据')
 return monsterRows(rows.map((cells,i)=>{
  if(cells.length!==keys.length)throw Error('第 '+(i+2)+' 行 · 列数与表头不符')
  const m=Object.fromEntries(keys.map((k,j)=>[k,cells[j]]))
  if(m.mod&&!/^[+-]?\d+$/.test(m.mod))throw Error('第 '+(i+2)+' 行 · 拼点加值须为整数')
  m.mod=Number(m.mod||0)
  return m
 }))
}
function importedMonsters(rows,library,copy=false){
 const original=new Map(library.map(m=>[m.name,m]))
 const reserved=new Set([...original.keys(),...rows.map(m=>m.name)])
 const fresh=[],preview=[]
 for(const row of rows){
  const prior=original.get(row.name)
  const differs=prior&&['mod','durability','skill','fx','art'].some(k=>(prior[k]??'')!==(row[k]??''))
  if(prior&&(!copy||!differs)){
   preview.push([differs?'同名不同内容 · 跳过':'相同 · 跳过',row]);continue
  }
  let name=row.name
  if(prior)for(let n=2;reserved.has(name);n++){
   const suffix=' ('+n+')'
   name=row.name.slice(0,18-suffix.length).replace(/[\uD800-\uDBFF]$/,'')+suffix
  }
  reserved.add(name)
  const next={...row,name}
  fresh.push(next);preview.push([prior?'另存':'新增',next])
 }
 if(library.length+fresh.length>200)throw Error('导入后超过库容量 200 项')
 return {preview,fresh}
}
function spawnNames(rows){
 const counts=new Map()
 return rows.map(({name})=>{
  const index=counts.get(name)||0
  counts.set(name,index+1)
  return {name:name+' #'+(index+1),slot:castSlot(name,index)}
 })
}
// Cast by template and ordinal, never by the visible (editable) label.
function castSlot(name,index){return '@spawn:'+JSON.stringify([name,index])}
function castOptions(pack){
 return (pack?.rows||[]).flatMap(row=>Array.from({length:row.count},(_,i)=>[castSlot(row.name,i),'本批 · '+row.name+' #'+(i+1)]))
}
function spawnOffsets(n,shape){
 const cols=shape==='rank'?Math.min(n,6):shape==='file'?Math.ceil(n/6):Math.ceil(Math.sqrt(n))
 return Array.from({length:n},(_,i)=>({
  x:i%cols-(Math.min(cols,n-Math.floor(i/cols)*cols)-1)/2,
  y:Math.floor(i/cols)-(Math.ceil(n/cols)-1)/2
 }))
}
function spawnClear(points,occupied,gap,radii=[]){
 return points.every((p,i)=>occupied.every(o=>
  Math.hypot(p.x-o.x,p.y-o.y)>=Math.max(gap*.85,(radii[i]??gap*.425)+(o.radius??gap*.425))-.0001))
}
function spawnPositions(rows,shape,center,gap,occupied,radii=[]){
 const spacing=Math.max(gap,...radii.map(r=>2*r))
 const offsets=spawnOffsets(rows.length,shape)
 // Shift the whole formation. Keep the relative spacing shown in preview.
 for(let r=0;r<=6;r++)for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){
  if(Math.max(Math.abs(x),Math.abs(y))!==r)continue
  const points=offsets.map(p=>({x:center.x+(p.x+x)*spacing,y:center.y+(p.y+y)*spacing}))
  if(spawnClear(points,occupied,gap,radii))return points
 }
 throw Error('附近空间不足，请平移到空白区域后再投放')
}
function monsterDesk({work,field,control,book,save,plan,place,source,mode,artwork=[],draft,preview:previewMap,clearPreview,goLive}){
 const library=book.monsters||[],key=plan?.id||'@free'
 const saved=book.packs?.find(p=>p.key===key)
 draft??={rows:structuredClone(saved?.rows||[]),shape:saved?.shape||'grid'}
 const roster=draft.rows
 const {area,status,button}=work(mode==='import'?'导入怪物模板':mode==='edit'?'怪物库':'调用怪物 · '+(plan?.name||'自由遭遇'))
 area.dataset.private='true'
 const hint=text=>{const p=document.createElement('p');p.textContent=text;area.append(p)}
 const download=(rows,name,csv=false)=>{
  const link=document.createElement('a')
  const data=csv?'\ufeff'+rows.replaceAll('\t',',').replaceAll('\n','\r\n'):JSON.stringify(rows,null,2)
  link.href=URL.createObjectURL(new Blob([data],{type:csv?'text/csv;charset=utf-8':'application/json'}))
  link.download=name+(csv?'.csv':'.json');link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
 }
 const open=(next,updated=book)=>monsterDesk({work,field,control,book:updated,save,plan,place,source,mode:next,artwork,draft,preview:previewMap,clearPreview,goLive})
 function commit(next,msg){
  const updated=save({monsters:next.length?monsterRows(next):[]})
  open('pack',updated).textContent=msg
 }
 if(mode!=='pack'&&library.length)area.append(button('返回名单',()=>{open('pack')}))
 if(mode==='import'){
  hint('选择 JSON、UTF-8 CSV / TSV 或从表格连同表头一起粘贴。首列可用「名称」，其余为拼点加值、耐久、公开能力、公开效果。库内同名跳过。')
  const file=document.createElement('input')
  file.type='file';file.accept='.json,.csv,.tsv,application/json,text/csv,text/tab-separated-values';area.append(file)
  const raw=control(area,'表格或 JSON','',500000,true)
  raw.rows=6
  const preview=document.createElement('div')
  preview.className='importPreview';preview.setAttribute('role','status');area.append(preview)
  const policy=field(area,'同名且内容不同',[['skip','跳过，保留原模板'],['copy','另存副本，不改旧名单']],'skip')
  policy.onchange=previewRows
  function inspectRows(){
   return importedMonsters(parseMonsterText(raw.value),library,policy.value==='copy')
  }
  let reading=0
  function previewRows(){
   preview.replaceChildren()
   if(!raw.value.trim())return
   try{
    const {preview:parsed,fresh}=inspectRows()
    preview.append('新增 '+fresh.length+' 项 · 同名跳过 '+(parsed.length-fresh.length)+' 项')
    for(const [action,m] of parsed){
     const row=document.createElement('div')
     row.textContent=[action,m.name,'拼点 '+m.mod,m.durability,m.skill,m.fx].filter(Boolean).join(' · ')
     preview.append(row)
    }
   }catch(e){preview.textContent=e.message}
  }
  let previous='',pendingRead=null
  const undoFile=button('恢复读取前的内容',()=>{
   raw.value=previous;previous='';undoFile.hidden=true;raw.oninput()
   return '已恢复输入框，怪物库未变化'
  })
  undoFile.hidden=true;preview.before(undoFile)
  raw.oninput=()=>{reading++;status.textContent='';previewRows()}
  async function readFile(f){
   if(!f)return
   const request=pendingRead=++reading
   status.textContent='正在读取文件…'
   try{
    if(f.size>500000)throw Error('文件超过 500 KB')
    const bytes=await f.arrayBuffer()
    if(request!==reading||!raw.isConnected)return
    let text
    try{text=new TextDecoder('utf-8',{fatal:true}).decode(bytes)}
    catch{throw Error('请先将文件另存为 UTF-8 编码')}
    parseMonsterText(text)
    previous=raw.value;undoFile.hidden=!previous
    raw.value=text;previewRows();status.textContent='已读取 · '+f.name+' · 确认后导入'
   }catch(e){if(request===reading)status.textContent='未替换输入内容 · '+e.message}
   finally{if(request===pendingRead)pendingRead=null}
  }
  file.onchange=()=>{readFile(file.files[0]);file.value=''}
  const drop=document.createElement('div')
  drop.className='monsterDrop';drop.textContent='拖入一个 JSON、CSV 或 TSV 文件'
  file.before(drop);drop.append(file)
  for(const el of [drop,raw]){
   el.ondragover=e=>{
    if(!e.dataTransfer.types.includes('Files'))return
    e.preventDefault();e.dataTransfer.dropEffect='copy';drop.classList.add('over')
   }
   el.ondragleave=()=>drop.classList.remove('over')
   el.ondrop=e=>{
    const files=e.dataTransfer.files
    if(!files.length)return
    e.preventDefault();drop.classList.remove('over')
    if(files.length!==1){reading++;status.textContent='请一次只拖入一个文件';return}
    readFile(files[0])
   }
  }
  const example=JSON.stringify([{name:'占位怪物',mod:0,durability:'',skill:'',fx:''}],null,2)
  const sheet='名称\t拼点加值\t耐久\t公开能力\t公开效果\n占位怪物\t0\t\t\t'
  raw.placeholder=sheet
  area.append(button('表格示例',()=>{if(raw.value)return '请先清空输入框';raw.value=sheet;raw.oninput()}))
  area.append(button('下载模板',()=>download(JSON.parse(example),'外境-怪物模板')),button('下载 CSV 模板',()=>download(sheet,'外境-怪物模板',true)))
  area.append(button('填入示例',()=>{if(raw.value)return '请先清空输入框';raw.value=example;raw.oninput()}),button('确认导入',()=>{
   if(pendingRead===reading)return '正在读取文件…'
   const {preview:parsed,fresh}=inspectRows()
   if(!fresh.length)return '全部同名，未写入'
   commit([...library,...fresh],'新增 '+fresh.length+' 项 · 跳过 '+(parsed.length-fresh.length)+' 项')
  }))
 }else if(mode==='edit'){
  const pick=field(area,'模板',[['','新建'],...library.map(v=>[v.name,v.name])],'')
  const inputs=[['name','名称',18],['mod','拼点加值',4],['durability','耐久（如 6/6，可空）',48],['skill','公开能力',360],['fx','公开效果',160]].map(([k,label,n])=>[k,control(area,label,k==='mod'?0:'',n,n>100)])
  const art=field(area,'棋子外观 · 取当前地图图片',[['','文字名牌'],...artwork],'')
  inputs.push(['art',art])
  function fill(v){
   art.querySelector('[data-missing]')?.remove()
   if(v?.art&&!artwork.some(([id])=>id===v.art)){
    const missing=new Option('原图已离场 · 保留引用',v.art);missing.dataset.missing='';art.add(missing)
   }
   for(const [k,el] of inputs)el.value=v?.[k]??(k==='mod'?0:'')}
  const uses=document.createElement('small'),confirmRow=document.createElement('div')
  const references=name=>{
   const plans=book.encounters||[]
   const slots=new Set(Array.from({length:20},(_,i)=>castSlot(name,i)))
   const ids=new Set((book.packs||[]).filter(p=>p.rows.some(r=>r.name===name)).map(p=>p.key))
   for(const plan of plans)if(plan.steps.some(s=>slots.has(s.actor)))ids.add(plan.id)
   for(const [id,rule] of Object.entries(book.pauseRules||{}))if(slots.has(rule.type==='actor'?rule.actor:rule.only))ids.add(id)
   if(roster.some(r=>r.name===name))ids.add(key)
   return Array.from(ids,id=>id==='@free'?'自由遭遇':plans.find(p=>p.id===id)?.name||'未命名名单')
  }
  const remove=button('删除未使用模板',()=>{
   const name=pick.value
   if(!name||references(name).length)return '请先解除名单和演出绑定'
   confirmRow.replaceChildren('删除本机模板「'+name+'」？不会移除已投放棋子。',button('确认删除模板',()=>{
    if(name!==pick.value||references(name).length)return '模板或绑定已变化，请重新检查'
    commit(library.filter(m=>m.name!==name),'已删除模板 · '+name)
   }),button('取消删除',()=>confirmRow.replaceChildren()))
  })
  const copy=button('复制为新模板',()=>{
   const original=pick.value
   if(!original)return '请先选择要复制的模板'
   let name
   for(let n=2;!name||library.some(m=>m.name===name);n++){
    const suffix=' ('+n+')'
    name=original.slice(0,18-suffix.length).replace(/[\uD800-\uDBFF]$/,'')+suffix
   }
   pick.value='';inputs[0][1].value=name;syncUse();inputs[0][1].select()
   return '已复制到表单，修改后点保存模板'
  })
  function syncUse(){
   confirmRow.replaceChildren()
   const used=pick.value?references(pick.value):[]
   copy.disabled=!pick.value;remove.disabled=!pick.value||!!used.length
   uses.textContent=!pick.value?'':used.length?'用于 '+used.join('、')+'。保存会影响下次投放。':'未被名单、步骤或暂停条件使用'
  }
  pick.onchange=()=>{fill(library.find(v=>v.name===pick.value));syncUse()}
  if(library.length)area.append(uses,copy,remove,confirmRow)
  syncUse()
  if(library.length)area.append(button('导出怪物库',()=>download(library,'外境-怪物库')))
  if(source)area.append(button('从选中单位填写',()=>{pick.value='';fill(source);syncUse()}))
  area.append(button('保存模板',()=>{
   const data=Object.fromEntries(inputs.map(([k,el])=>[k,k==='mod'?Number(el.value):el.value]))
   if(pick.value&&pick.value!==data.name.trim())return '请用「复制为新模板」改名，原名单将保留'
   commit([...library.filter(m=>m.name!==pick.value),data],'模板已保存')
  }),button('导入表格或 JSON',()=>{open('import')}))
 }else{
  hint('临时调整只影响本次投放，点「保存名单」才会修改预设。')
  if(library.length){
   const search=control(area,'查找名称或能力','',64)
   const pick=field(area,'怪物',library.map(v=>v.name),library[0].name)
   const summary=document.createElement('small');area.append(summary)
   pick.onchange=()=>{
    const m=library.find(v=>v.name===pick.value)
    summary.textContent=m?['拼点 '+m.mod,m.durability&&'耐久 '+m.durability,m.skill,m.fx].filter(Boolean).join(' · '):'没有匹配的模板'
   }
   search.oninput=()=>{
    const matches=library.filter(v=>[v.name,v.skill,v.fx].join(' ').toLowerCase().includes(search.value.trim().toLowerCase()))
    pick.replaceChildren(...matches.map(v=>new Option(v.name,v.name)));pick.onchange()
   }
   pick.onchange()
   const count=control(area,'数量',1,2);count.type='number';count.min=1;count.max=20
   const shape=field(area,'队形',[['grid','方阵'],['rank','横队'],['file','纵队']],draft.shape)
   const list=document.createElement('div'),preview=document.createElement('div'),countLabel=document.createElement('small')
   preview.className='packPreview'
   area.classList.add('monsterRoster')
   const actions=(...controls)=>{
    const row=document.createElement('div');row.className='packActions'
    row.append(...controls);return row
   }
   countLabel.setAttribute('aria-live','polite')
   const issues=document.createElement('p')
   issues.className='castWarnings'
   const revert=button('恢复已存名单',()=>{
    remember();draft.shape=shape.value=saved?.shape||'grid'
    roster.splice(0,roster.length,...structuredClone(saved?.rows||[]));paint()
   })
   const undo=button('撤销名单修改',()=>{
    const before=draft.undo?.pop()
    if(!before)return
    roster.splice(0,roster.length,...before.rows)
    draft.shape=shape.value=before.shape;paint()
   })
   function remember(){
    draft.undo??=[]
    draft.undo.push({shape:draft.shape,rows:structuredClone(roster)})
    if(draft.undo.length>40)draft.undo.shift()
   }
   shape.onchange=()=>{remember();paint()}
   const total=()=>roster.reduce((s,r)=>s+r.count,0)
   function paint(){
    clearPreview?.();status.textContent=''
    draft.shape=shape.value
    const changed=JSON.stringify(roster)!==JSON.stringify(saved?.rows||[])||draft.shape!==(saved?.shape||'grid')
    list.replaceChildren()
    undo.disabled=!draft.undo?.length;revert.disabled=!changed
    const slots=spawnNames(roster.flatMap(row=>Array(row.count).fill(row)))
    const bindings=new Set(slots.map(s=>s.slot))
    const absent=actor=>actor?.startsWith('@spawn:')&&!bindings.has(actor)
    const broken=(plan?.steps||[]).flatMap((s,i)=>absent(s.actor)?['第 '+(i+1)+' 步']:[])
    const rule=book.pauseRules?.[key]
    if(absent(rule?.type==='actor'?rule.actor:rule?.only))broken.push('暂停条件')
    issues.hidden=!broken.length
    issues.textContent=broken.length?'缺少本批怪物 · '+broken.join('、')+'。请补回数量或重新绑定。':''
    const names=roster.map(row=>row.name)
    const missing=library.filter(m=>names.includes(m.name)&&m.art&&!artwork.some(([id])=>id===m.art))
    countLabel.textContent=(changed?'未保存 · ':'')+'共 '+total()+' 枚 · 自动避开附近棋子'+(missing.length?' · 缺图改用名牌 '+missing.map(m=>m.name).join('、'):'')
    const points=spawnOffsets(slots.length,shape.value)
    const size=Math.max(1,...points.flatMap(p=>[Math.abs(p.x)*2+1,Math.abs(p.y)*2+1]))
    preview.hidden=!names.length
    preview.replaceChildren(...points.map((p,i)=>{
     const el=document.createElement('span')
     el.textContent=String(i+1);el.title=slots[i].name;el.style.left=(50+p.x*100/size)+'%';el.style.top=(50+p.y*100/size)+'%'
     return el
    }))
    let first=1
    for(const row of roster){
     const group=document.createElement('div'),label=document.createElement('span'),numbers=document.createElement('small')
     group.className='packRow'
     label.textContent=row.name+' × '+row.count
     numbers.textContent='落点 '+first+(row.count>1?'–'+(first+row.count-1):'')
     first+=row.count
     label.append(numbers)
     function change(text,action,delta,disabled){
      const b=button(text,()=>{
       remember()
       if(!delta)roster.splice(roster.indexOf(row),1)
       else row.count+=delta
       paint()
      })
      b.disabled=!!disabled
      b.setAttribute('aria-label',action+' '+row.name)
      return b
     }
     group.append(label,change('−','减少',-1,row.count<=1),change('＋','增加',1,total()>=20),change('移除','移除',0))
     list.append(group)
    }
    if(!roster.length)list.textContent='尚未添加怪物'
   }
   area.append(button('加入名单',()=>{
    if(!pick.value)return '请选择模板'
    const n=Number(count.value)
    if(!Number.isInteger(n)||n<1||total()+n>20)return '一次遭遇可投放 1–20 枚'
    remember()
    const row=roster.find(r=>r.name===pick.value)
    if(row)row.count+=n;else roster.push({name:pick.value,count:n})
    paint()
   }),list,actions(undo,revert),issues,countLabel,preview)
   paint()
   const expand=()=>roster.flatMap(r=>Array(r.count).fill(library.find(v=>v.name===r.name)))
   if(previewMap)area.append(actions(button('预览地图落点',()=>total()?previewMap(expand(),shape.value):'请先加入名单'),
    button('取消预览',()=>{clearPreview();return '已取消 · 投放将按当前视野计算'})))
   const saveList=button('保存名单',()=>{
    const updated=save({packs:[...(book.packs||[]).filter(p=>p.key!==key),{key,shape:shape.value,rows:structuredClone(roster)}]})
    draft.undo=[];open('pack',updated).textContent='名单已保存 · '+total()+' 枚'
   })
   const note=document.createElement('small')
   let planning=!!goLive
   const deploy=button('',async()=>{
    if(!total())return '请先加入名单'
    if(planning){
     goLive();goLive=null;planning=false;paintDeploy()
     return '已转到表现层 · 尚未投放'
    }
    await place(expand(),shape.value)
   })
   function paintDeploy(){
    deploy.textContent=planning?'转到表现层准备投放':'投放到地图 · 加入乙方'
    note.textContent=planning?'配置层只预览。转到表现层会保留当前名单和落点。':'投放会立即创建全桌可见的棋子，编队仍需发布。'
    deploy.className='deployNow'
   }
   deploy.addEventListener('click',e=>{
    if(e.detail>1){e.preventDefault();e.stopImmediatePropagation()}
   },true)
   paintDeploy()
   area.append(actions(saveList),note,actions(deploy))
  }
  const links=document.createElement('div')
  links.className='packActions'
  links.append(button('新建或修改模板',()=>{open('edit')}),button('导入表格或 JSON',()=>{open('import')}))
  area.append(links)
 }
 return status
}

// Host-only scene graph. Store answers per imported copy, never in the show packet.
function storyText(v,max){return typeof v==='string'&&!!v.trim()&&v.length<=max}
function validStoryStep(s){
 return (s.hold==null||typeof s.hold==='boolean')&&(s.seconds==null||Number.isInteger(s.seconds)&&s.seconds>=2&&s.seconds<=60)
  &&(s.group==null||storyText(s.group,32))&&(s.clue==null||storyText(s.clue.title,36)&&storyText(s.clue.text,600))
}
function validStoryRoute(r){
 const pair=v=>storyText(v?.key,32)&&storyText(v?.value,48)
 return r==null||typeof r==='object'&&!Array.isArray(r)&&(r.mode==null||['story','battle'].includes(r.mode))
 &&(r.requires==null||Array.isArray(r.requires)&&r.requires.every(pair))
 &&(r.options==null||Array.isArray(r.options)&&r.options.every(v=>storyText(v?.label,36)&&storyText(v.to,32)&&(v.key==null&&v.value==null||pair(v))))
}
function restoreStoryStep(s,original){
 for(const k of ['hold','group','seconds'])if(original[k]!=null)s[k]=original[k]
 if(original.clue)s.clue={title:original.clue.title,text:original.clue.text}
}
// Match the authoring tool's checks. Only options in this copy can establish a prerequisite.
function checkStoryAssignments(plans){
 const writes=new Set(),pair=v=>JSON.stringify([v.key,v.value])
 for(const p of plans)for(const o of p.route?.options||[])if(o.key)writes.add(pair(o))
 for(const p of plans){
  const seen=new Map()
  for(const v of p.route?.requires||[]){
   if(seen.has(v.key)&&seen.get(v.key)!==v.value)throw Error('「'+p.name+'」同一变量的前置值互相冲突')
   if(!writes.has(pair(v)))throw Error('「'+p.name+'」缺少可设置前置条件的选项 · '+v.key+'＝'+v.value)
   seen.set(v.key,v.value)
  }
 }
}
function importRoutes(scenes,plans){
 const names=new Map(scenes.map((s,i)=>[s.plan.name,plans[i].name]))
 if(names.size!==plans.length)throw Error('剧本内场次重名，请先区分场次')
 for(const [i,{route}] of scenes.entries()){
  if(!route)continue
  if(!validStoryRoute(route))throw Error('第 '+(i+1)+' 场 · 分支格式错误')
  const target=plans[i].route=structuredClone(route)
  for(const op of target.options||[]){
   if(!names.has(op.to))throw Error('第 '+(i+1)+' 场 · 找不到分支目标 '+op.to)
   op.to=names.get(op.to)
  }
 }
 checkStoryAssignments(plans)
}
function storyContext(book,plan){
 const volume=book.scriptBooks?.find(s=>s.scenes.includes(plan?.id))
 const scenes=(book.encounters||[]).filter(p=>volume?.scenes.includes(p.id))
 const facts=new Map((volume?.facts||[]).map(v=>[v.key,v.value]))
 const missing=(p,answers=facts)=>(p?.route?.requires||[]).filter(c=>answers.get(c.key)!==c.value)
 const label=p=>missing(p).map(c=>c.key+'＝'+c.value).join('、')
 const fields=new Map()
 for(const p of scenes)for(const v of [...(p.route?.requires||[]),...(p.route?.options||[])]){
  if(!v.key)continue
  if(!fields.has(v.key))fields.set(v.key,new Set())
  fields.get(v.key).add(v.value)
 }
 return {volume,scenes,facts,fields,missing,label}
}
function batchToggle(area,n){
 const row=document.createElement('label'),el=document.createElement('input')
 el.type='checkbox';row.className='storyBatch'
 row.append(el,'换场前暂藏原场投放 · '+n+' 批');area.append(row)
 return el
}
function transitionPreview(panel,summarize){
 const fold=document.createElement('details'),title=document.createElement('summary'),body=document.createElement('div')
 fold.className='transitionPreview';title.textContent='切场核对 · 棋子、布景与声音'
 fold.append(title,body);panel.append(fold)
 return target=>{
  fold.hidden=!target||!summarize
  body.textContent=fold.hidden?'':summarize(target)
 }
}
function storyChoices({work,book,plan,field,apply,activeBatches,transitionSummary}){
 const {area,status,button}=work('剧情走向 · 仅主持人')
 area.dataset.private='true'
 const {volume,scenes,facts,fields,missing}=storyContext(book,plan)
 if(!volume){status.textContent='请先选定剧本场次';return}
 const panel=document.createElement('section');panel.className='storyChoices';area.append(panel)
 function line(text,tag='p'){
  const el=document.createElement(tag);el.textContent=text;panel.append(el);return el
 }
 line(plan.name,'h3')
 status.textContent='记录只保存在本机，选择分支不会播出'
 const controls=new Map()
 if(fields.size){
  line('本剧记录 · 可手动修正','strong')
  for(const [key,values] of fields){
   controls.set(key,field(panel,key,[['','尚未确定'],...[...values].map(v=>[v,v])],facts.get(key)||''))
  }
  panel.append(button('只保存记录',()=>commit()))
 }
 const read=()=>new Map([...controls].filter(([,el])=>el.value).map(([k,el])=>[k,el.value]))
 const exits=plan.route?.options||[]
 line(exits.length?'建议去向':'本场没有指定去向，可从场次目录另选。','strong')
 const choose=field(panel,'下一场',[['','选择后再确认'],...exits.map((v,i)=>[String(i),v.label+' → '+v.to])],'')
 choose.parentElement.hidden=!exits.length
 const detail=line(''),blocked=line('')
 blocked.className='storyLocks'
 const preview=transitionPreview(panel,transitionSummary)
 const hide=activeBatches?batchToggle(panel,activeBatches):null
 const go=button('记录并选定下一场',()=>commit(exits[Number(choose.value)]))
 panel.append(go);go.hidden=!exits.length
 function resolve(exit){
  const answers=read()
  if(exit?.key)answers.set(exit.key,exit.value)
  const target=scenes.find(p=>p.name===exit?.to)
  const needs=missing(target,answers)
  return {target,answers,needs}
 }
 function commit(exit){
  const {target,answers,needs}=resolve(exit)
  if(exit&&(!target||needs.length))throw Error('请先确认前置条件')
  return apply(volume.id,[...answers].map(([key,value])=>({key,value})),target,!!hide?.checked)
 }
 function paint(){
  const reasons=[],allowed=[]
  for(const [i,op] of exits.entries()){
   const {target,needs}=resolve(op)
   if(!target)reasons.push(op.to+' · 找不到场次')
   else if(needs.length)reasons.push(op.to+' · 需 '+needs.map(c=>c.key+'＝'+c.value).join('、'))
   else allowed.push(op.to)
   choose.options[i+1].disabled=!target||!!needs.length
   choose.options[i+1].text=(needs.length?'未满足 · ':'')+op.label+' → '+op.to
  }
  const op=choose.value?exits[Number(choose.value)]:null
  const {target,needs}=resolve(op)
  preview(target)
  if(hide){
   hide.parentElement.hidden=!target||target===plan
   if(hide.parentElement.hidden)hide.checked=false
  }
  go.disabled=!target||!!needs.length
  blocked.hidden=!reasons.length
  blocked.textContent=reasons.map(reason=>'锁定　'+reason).join('\n')
  detail.textContent=!op?(allowed.length===1?'可选　'+allowed[0]:exits.length?'核对记录后选择下一场。':''):
    [op.key&&'将记录 '+op.key+'＝'+op.value,'前往 '+op.to,...needs.map(x=>'缺少 '+x.key+'＝'+x.value)].filter(Boolean).join(' · ')
 }
 panel.onchange=paint;paint()
}
function storyStepEditor(area,control,field){
 const fold=document.createElement('details'),label=document.createElement('summary')
 fold.className='storyEdit';label.textContent='等回应、对白与私密线索';fold.append(label);area.append(fold)
 const mode=field(fold,'执行后',[['','常规推进'],['hold','保持字幕并等待回应']],'')
 const group=control(fold,'对白组 · 相邻同名可连播','',32)
 const seconds=control(fold,'正式停留秒数 · 2 至 60','',2)
 seconds.type='number';seconds.min=2;seconds.max=60;seconds.placeholder='按字数估算'
 const title=control(fold,'私密线索标题','',36)
 const text=control(fold,'仅供定向发送 · 正文','',600,true)
 return {
  load(s){mode.value=s.hold?'hold':'';group.value=s.group||'';seconds.value=s.seconds??'';title.value=s.clue?.title||'';text.value=s.clue?.text||''},
  save(s){
   if(mode.value)s.hold=true
   if(group.value.trim())s.group=group.value.trim()
   if(seconds.value)s.seconds=Number(seconds.value)
   if(title.value.trim()||text.value.trim())s.clue={title:title.value.trim(),text:text.value.trim()}
  }
 }
}

// OBR broadcast is room-wide. Only control messages, ephemeral public keys and
// ciphertext cross it. The OBR-authenticated connection identifies the sender.
function privateClues({obr,host,uid,scope,work,act,note}){
 const channel='cn.westmarch/clue-v1',rsa={name:'RSA-OAEP',hash:'SHA-256'}
 const waiters=new Map(),invitations=new Map()
 const bytes=s=>new TextEncoder().encode(s)
 const encode=b=>btoa(String.fromCharCode(...new Uint8Array(b)))
 const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
 const binding=m=>bytes(JSON.stringify([channel,m.id,m.room,m.from,m.source,m.to,m.target]))
 const valid=c=>c&&typeof c.title==='string'&&c.title.trim()&&c.title.length<=80&&
   typeof c.text==='string'&&c.text.trim()&&c.text.length<=2400
 const label=p=>(p.name||'玩家')+' · '+p.id.slice(-6)+' / '+p.connectionId.slice(-4)
 const storage=()=>scope()+'/clue-book/'+(host()?'gm':'player')
 let generation=0,me=null,keys,off,refresh,listener
 function reset(){
  generation++
  off?.();off=null;keys=null;me=null;refresh=null;listener=null
  for(const pending of [...waiters.values()])pending.stop()
  waiters.clear();invitations.clear()
 }
 function active(s){return !!s&&s===me&&s.uid===uid()&&s.gm===host()&&s.room===obr.room.id}
 async function identity(){
  const [id,connectionId,role]=await Promise.all([obr.player.getId(),obr.player.getConnectionId(),obr.player.getRole()])
  return {id,connectionId,role}
 }
 async function checked(s){
  const user=await identity()
  return active(s)&&user.id===s.id&&user.connectionId===s.connectionId&&user.role===s.role
 }
 async function peer(s,id,connectionId){
  const players=await obr.party.getPlayers()
  if(!await checked(s))return
  const matches=players.filter(p=>p.connectionId===connectionId)
  if(matches.length===1&&matches[0].id===id&&matches[0].role===(s.gm?'PLAYER':'GM'))return matches[0]
 }
 async function start(){
  reset()
  const current=generation
  if(!obr?.broadcast||!uid()||!obr.room?.id||!globalThis.crypto?.subtle||!crypto.randomUUID)return
  try{
   const user=await identity()
   if(current!==generation||!user.id||!user.connectionId||user.role!==(host()?'GM':'PLAYER')||uid()!==obr.room.id+'/'+user.id)return
   off=obr.broadcast.onMessage(channel,event=>{receive(me,event).catch(()=>{})})
   me={...user,room:obr.room.id,uid:uid(),gm:host()};refresh?.()
  }catch{if(current===generation)me=null}
 }
 function records(){
  const history=JSON.parse(localStorage.getItem(storage())||'[]')
  if(!Array.isArray(history))throw Error('线索册读取失败')
  return history
 }
 function add(entry){
  const history=records()
  if(!history.some(v=>v.id===entry.id)){
   localStorage.setItem(storage(),JSON.stringify([entry,...history]))
   listener?.()
  }
 }
 function send(s,p,type,id,fields={}){
  if(!active(s))throw Error('连接已变化')
  const packet={type,id,room:s.room,from:s.id,source:s.connectionId,to:p.id,target:p.connectionId,...fields}
  if(bytes(JSON.stringify(packet)).length>15800)throw Error('线索过长，请分段投递')
  return obr.broadcast.sendMessage(channel,packet,{destination:'REMOTE'})
 }
 async function receive(s,{connectionId,data:m}){
  if(!active(s)||!m||m.source!==connectionId||m.target!==s.connectionId||m.to!==s.id||m.room!==s.room||
   typeof m.id!=='string'||m.id.length!==36||!['request','key','mail','ack'].includes(m.type))return
  const p=await peer(s,m.from,connectionId)
  if(!p)return
  if(s.gm){
   const w=waiters.get(m.id)
   if(w&&w.type===m.type&&w.id===p.id&&w.connection===connectionId&&
    (w.type!=='ack'||m.proof===w.proof))w.done(m)
   return
  }
  if(m.type==='request'){
   for(const [id,v] of invitations)if(v.until<Date.now())invitations.delete(id)
   if(invitations.size>=32||invitations.has(m.id))return
   const owner={source:m.source,from:m.from,until:Date.now()+30000}
   invitations.set(m.id,owner)
   keys??=crypto.subtle.generateKey({...rsa,modulusLength:2048,publicExponent:new Uint8Array([1,0,1])},false,['encrypt','decrypt'])
   const pair=await keys
   const pub=await crypto.subtle.exportKey('spki',pair.publicKey)
   if(active(s)&&invitations.get(m.id)===owner)await send(s,p,'key',m.id,{pub:encode(pub)})
   return
  }
  const invite=invitations.get(m.id)
  if(m.type!=='mail'||!invite||invite.until<Date.now()||invite.source!==m.source||invite.from!==m.from||!keys)return
  invitations.delete(m.id)
  const raw=await crypto.subtle.decrypt({name:'RSA-OAEP'},(await keys).privateKey,decode(m.wrapped))
  const aes=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt'])
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(m.iv),additionalData:binding(m)},aes,decode(m.body))
  const clue=JSON.parse(new TextDecoder().decode(plain))
  if(!valid(clue)||typeof clue.proof!=='string'||clue.proof.length!==36||!await checked(s))return
  // Only acknowledge durable receipt. Never reveal clue text in a toast.
  try{add({id:m.id,title:clue.title,text:clue.text,who:label(p),time:Date.now()})}
  catch{note('线索未存入本机，请检查浏览器存储');return}
  note('收到私密线索 · 请查看个人线索册')
  await send(s,p,'ack',m.id,{proof:clue.proof})
 }
 function expect(s,p,type,id,run,proof){
  return new Promise(resolve=>{
   const done=value=>{
    if(waiters.get(id)!==w)return
    clearTimeout(timer);waiters.delete(id);resolve(value)
   }
   const w={id:p.id,connection:p.connectionId,type,proof,done,stop:()=>done(null)}
   waiters.set(id,w)
   const timer=setTimeout(w.stop,8000)
   Promise.resolve().then(run).catch(w.stop)
  })
 }
 async function deliver(s,p,clue,stillOpen){
  if(!s?.gm||!await peer(s,p.id,p.connectionId))throw Error('请刷新并重新选择在线玩家')
  const id=crypto.randomUUID(),proof=crypto.randomUUID()
  const reply=await expect(s,p,'key',id,()=>send(s,p,'request',id))
  if(!reply||!active(s))throw Error('未建立私密通道，未发送内容。可复制后手动私发')
  const pub=await crypto.subtle.importKey('spki',decode(reply.pub),rsa,false,['encrypt'])
  const aes=await crypto.subtle.generateKey({name:'AES-GCM',length:256},true,['encrypt'])
  const raw=await crypto.subtle.exportKey('raw',aes)
  const wrapped=await crypto.subtle.encrypt({name:'RSA-OAEP'},pub,raw)
  const iv=crypto.getRandomValues(new Uint8Array(12))
  const route={id,room:s.room,from:s.id,source:s.connectionId,to:p.id,target:p.connectionId}
  const body=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:binding(route)},aes,bytes(JSON.stringify({...clue,proof})))
  if(!stillOpen()||!await peer(s,p.id,p.connectionId)||!stillOpen())throw Error('现场已变化，请重新核对')
  const receipt=await expect(s,p,'ack',id,()=>send(s,p,'mail',id,{iv:encode(iv),wrapped:encode(wrapped),body:encode(body)}),proof)
  if(!active(s))return
  const status=receipt?'已送达':'未确认 · 请先向玩家核实，避免重复发送'
  try{add({id,...clue,who:label(p),time:Date.now(),status})}catch{return status+' · 未能保存本机记录'}
  return status
 }
 function open(clue){
  if(!uid()||!scope())return note('请等待房间身份就绪')
  const gm=host(),owner=uid(),stamp=generation
  const {area,status}=work(gm?'定向投递':'个人线索册')
  area.dataset.private='true'
  const panel=document.createElement('div');panel.className='clueDesk';area.append(panel)
  const current=()=>panel.isConnected&&stamp===generation&&owner===uid()&&gm===host()&&panel.closest('dialog')?.open!==false
  const el=(tag,text='')=>{const e=document.createElement(tag);e.textContent=text;return e}
  const book=el('div');book.className='clueBook'
  function redraw(){
   if(!current())return
   let list
   try{list=records()}catch{book.textContent='无法读取本机线索册';return}
   book.replaceChildren(el('b',(gm?'投递记录':'我的线索')+' · '+list.length))
   if(!list.length)book.append(el('small',gm?'尚无投递记录':'收到的线索会保存在这里'))
   for(const item of list){
    const row=el('details'),title=el('summary',item.title),time=new Date(item.time).toLocaleString()
    const remove=el('div')
    const erase=act('删除本机记录',()=>{
     remove.replaceChildren(act('确认删除',()=>{
      if(!current())return
      try{localStorage.setItem(storage(),JSON.stringify(records().filter(v=>v.id!==item.id)));redraw()}
      catch{status.textContent='删除失败，请检查本机存储'}
     }),act('取消',()=>remove.replaceChildren(erase)))
    })
    remove.append(erase)
    row.append(title,el('small',item.who+' · '+time),el('p',item.text))
    if(gm)row.append(el('small',item.status))
    row.append(remove);book.append(row)
   }
  }
  listener=redraw
  refresh=null
  if(gm){
   panel.innerHTML=`<label>收件玩家<select class="clueRecipient"><option value="">请选择一名玩家</option></select></label>
    <label>标题<input class="clueTitle" maxlength="80"></label>
    <label>私密正文<textarea class="clueText" rows="5" maxlength="2400"></textarea></label>
    <small class="clueRoute"></small><div class="clueActions"></div><div class="clueCheck"></div>`
   const q=sel=>panel.querySelector(sel),select=q('select'),title=q('input'),text=q('textarea')
   const check=q('.clueCheck'),hint=q('.clueRoute')
   title.value=clue?.title||'';text.value=clue?.text||''
   let players=[],request=0,busy=false
   const invalidate=()=>{check.replaceChildren();status.textContent=''}
   panel.oninput=invalidate;select.onchange=invalidate
   async function refreshPlayers(){
    if(!current()||busy)return
    const serial=++request,s=me
    invalidate();players=[];select.replaceChildren(new Option('请选择一名玩家',''))
    hint.textContent='未连接私密通道。可复制后自行私发'
    if(!active(s))return
    try{
     const peers=await obr.party.getPlayers()
     if(!current()||serial!==request||!await checked(s))return
     players=peers.filter(p=>p.id&&p.connectionId&&p.role==='PLAYER')
     for(const p of players)select.add(new Option(label(p),p.connectionId))
     hint.textContent=players.length?'仅所选连接可解密。送达表示已存入对方本机。':'暂无在线玩家，可刷新或手动私发'
    }catch{if(current())hint.textContent='无法获取玩家，可复制后自行私发'}
   }
   const review=act('核对收件人',()=>{
    if(!current()||busy)return
    const p=players.find(v=>v.connectionId===select.value)
    if(!p){status.textContent='请先选择一名在线玩家';return}
    const draft={title:title.value,text:text.value}
    if(!valid(draft)){status.textContent='请填写标题与正文，正文最多 2400 字';return}
    const s=me
    const confirm=act('确认私发',async()=>{
     if(!current()||busy||!confirm.isConnected||select.value!==p.connectionId||draft.title!==title.value||draft.text!==text.value)return
     busy=true;check.replaceChildren()
     status.textContent='正在核验收件连接…'
     for(const field of [select,title,text,review,reload,copy])field.disabled=true
     try{
      const result=await deliver(s,p,draft,current)
      if(current())status.textContent=result||'投递未确认'
     }catch{if(current())status.textContent='未建立私密通道或连接已变化。可刷新后核对或复制手动私发'}
     finally{busy=false;for(const field of [select,title,text,review,reload,copy])field.disabled=false;select.value=''}
    })
    check.replaceChildren(el('b','仅投给 '+label(p)),el('small',draft.title),confirm,act('取消',invalidate))
    confirm.scrollIntoView({block:'nearest'})
   })
   const reload=act('刷新玩家',refreshPlayers)
   const copy=act('复制手动私发',async()=>{
    if(!text.value.trim()){status.textContent='请先填写正文';return}
    try{
     await navigator.clipboard.writeText([title.value,text.value].filter(Boolean).join('\n'))
     status.textContent='已复制，尚未发送。请自行选择私聊窗口'
    }catch{text.focus();text.select();status.textContent='已选中正文，可手动复制'}
   })
   q('.clueActions').append(review,reload,copy)
   refresh=refreshPlayers;refreshPlayers()
  }
  panel.append(book,el('small','内容保存在本机浏览器，同一设备的使用者可能看到。删除仅影响本机。'))
  redraw()
 }
 return {start,reset,open}
}

// Actor ownership requires BOTH a local list of original item IDs and the opaque
// batch token on each map item. Never infer ownership from a name, art or team.
function castBatchStore(scope,key,offline){
 const path=scope+'/cast-batches/'+key,tag=key+'/batch'
 function read(){
  const value=JSON.parse(localStorage.getItem(path)||'[]')
  if(!Array.isArray(value)||!value.every(b=>b&&typeof b.id==='string'&&Array.isArray(b.parts)&&b.held))throw Error('投放记录格式异常')
  return value
 }
 function save(rows){localStorage.setItem(path,JSON.stringify(rows))}
 function register(id,plan,pieces,slots){
  const rows=read()
  const parts=pieces.map((p,i)=>({id:p.id,slot:slots[i].slot,name:slots[i].name,...(offline?{piece:p}:{})}))
  rows.push({id,plan:plan?.id||'@free',name:plan?.name||'自由遭遇',parts,held:{},time:Date.now()})
  // Refuse to create an untracked batch if local storage is full.
  save(rows)
 }
 function views(items,rows=read()){
  const byId=new Map(items.map(p=>[p.id,p]))
  return rows.map((b,i)=>{
   const live=[],away=[]
   for(const part of b.parts){
    const piece=byId.get(part.id)||(offline&&b.held[part.id]?part.piece:null)
    if(!piece||piece.metadata?.[tag]!==b.id)continue
    if(offline?byId.has(part.id):piece.visible!==false)live.push(piece)
    else if(b.held[part.id])away.push(piece)
   }
   return {b,number:i+1,live,away}
  }).filter(v=>v.live.length||v.away.length)
 }
 function restoreLocal(data){
  const intended=new Set(data?.units?.map(u=>u.id))
  return read().flatMap(b=>b.parts.filter(p=>p.piece&&intended.has(p.id)&&!b.held[p.id]).map(p=>p.piece))
 }
 // If the last deployment was hidden, an earlier batch can resume its own role.
 function actor(plan,slot,items){
  const current=views(items).reverse().find(v=>v.b.plan===plan&&v.live.length)
  return current?.b.parts.find(p=>p.slot===slot)?.id
 }
 // Every map write is reversible; backups stay local and contain no journal
 // entries for unrelated characters. In particular no plan names go to OBR.
 async function set({obr,state,items,ids,restore,guard,current,commit,stamp}){
  const api=obr?.scene.items
  if(obr&&await obr.player.getRole()!=='GM')throw Error('仅主持人可管理投放')
  const all=api?await api.getItems():items
  const prior=localStorage.getItem(path)
  const rows=read(),selected=views(all,rows).filter(v=>ids.includes(v.b.id))
  const changed=[],adding=[]
  for(const {b,live,away} of selected){
   for(const piece of restore?away:live){
    const i=state.units.findIndex(u=>u.id===piece.id)
    if(restore){
     const old=b.held[piece.id]
     if(i<0&&old.unit)adding.push(old)
     delete b.held[piece.id]
    }else b.held[piece.id]={index:i,unit:i<0?null:structuredClone(state.units[i])}
    changed.push(piece)
   }
  }
  if(!changed.length)throw Error('没有可操作的本机投放，请重新核对地图')
  const affected=new Set(changed.map(p=>p.id))
  const next=adjustCastRoster(state,affected,adding,restore)
  const check=async()=>{
   if(obr&&((await obr.scene.getMetadata())?.[key]?.stamp||'')!==stamp)throw Error('编队已更新，请重新核对')
   if(!guard())throw Error('场景或编队已变化，请重新核对')
  }
  await check()
  if(prior!==localStorage.getItem(path))throw Error('批次记录已变化，请重新打开')
  if(!restore)save(rows)
  const pending=localStorage.getItem(path)
  const update=(pieces,on)=>api.updateItems(pieces,draft=>{for(const p of draft)p.visible=on})
  let touched=false
  try{
   let scene
   if(api){
    touched=true
    await update(changed,restore)
    scene=await api.getItems()
    if(changed.some(p=>!scene.some(t=>t.id===p.id&&t.metadata?.[tag]===p.metadata[tag]&&(t.visible!==false)===restore)))
     throw Error('地图未完整更新，请检查权限')
    await check()
   }else scene=restore?[...items,...changed]:items.filter(p=>!affected.has(p.id))
   await commit(next,scene,affected)
  }catch(e){
   if(current()){
    if(touched)try{
     const scene=await api.getItems()
     const undo=scene.filter(t=>changed.some(p=>t.id===p.id&&p.metadata[tag]===t.metadata?.[tag])&&(t.visible!==false)===restore)
     if(current()&&undo.length)await update(undo,!restore)
    }catch{throw Error('编队同步失败，地图回退未完成。请核对批次与地图可见性。')}
    if(!restore&&prior&&localStorage.getItem(path)===pending)localStorage.setItem(path,prior)
   }
   throw e
  }
  let message=(restore?'已恢复 ':'已暂藏 ')+affected.size+' 枚 · '+(offline?'本机编队已保存':'已同步地图与编队')
  if(restore)try{
   if(pending!==localStorage.getItem(path))throw Error('批次已更新')
   save(rows)
  }catch{message+=' · 本机记录未能更新，请检查存储'}
  return message
 }
 return {register,tag,views,restoreLocal,actor,set}
}

function adjustCastRoster(state,affected,adding,restore){
 const units=structuredClone(state.units.filter(u=>restore||!affected.has(u.id)))
 if(restore){
  for(const {index,unit} of adding.sort((a,b)=>a.index-b.index)){
   // Do not replay an old attack after an intermission, e.g. on a different turn.
   const restored={...unit,target:'',object:'',kind:'',move:'',motif:'',extra:[]}
   units.splice(Math.min(index,units.length),0,restored)
  }
 }else for(const u of units){
  if(affected.has(u.target)||affected.has(u.object))Object.assign(u,{target:'',object:'',kind:'',move:'',motif:''})
  if(u.extra)u.extra=u.extra.filter(a=>!affected.has(a.target))
 }
 const order=(state.order||[]).filter(ref=>{
  if(restore)return true
  try{const [a,b]=JSON.parse(ref);return !affected.has(a)&&!affected.has(b)}catch{return true}
 })
 return {...state,units,order,cast:null}
}

async function castBatchPanel({work,plan,records,change,dirty,reopen,guard,plans}){
 const {area,button,status}=work('投放批次')
 area.dataset.private='true'
 const section=document.createElement('section')
 section.className='castBatches';area.append(section)
 function el(parent,tag,text){
  const x=document.createElement(tag);x.textContent=text;parent.append(x);return x
 }
 status.textContent='正在读取本机投放…'
 try{
  const views=await records()
  if(!guard()||!section.isConnected)return
  if(!views.length){status.textContent='当前地图没有本机管理的投放。旧版棋子不会自动纳入。';return}
  status.textContent=dirty?'有未发布的编队修改，请先核对并发布编队。':'只管理本机投放。暂藏不删除棋子，恢复时保留位置和战况。'
  el(section,'p','操作会同步公开地图和编队。暂藏会取消相关目标，恢复后需重新指定。')
  const action=(text,ids,restore)=>button(text,async()=>{
   const message=await change(ids,restore)
   if(guard()&&section.isConnected&&section.closest('dialog')?.open)await reopen(message)
  })
  for(const here of [true,false]){
   const subset=views.filter(v=>(v.b.plan===plan)===here).reverse()
   if(!subset.length)continue
   el(section,'h3',here?'本场投放':'其他场次')
   if(here){
    const live=subset.filter(v=>v.live.length).map(v=>v.b.id),away=subset.filter(v=>v.away.length).map(v=>v.b.id)
    if(live.length>1)section.append(action('暂藏本场全部',live,false))
    if(away.length>1)section.append(action('恢复本场全部',away,true))
   }
   for(const {b,number,live,away} of subset){
    const row=el(section,'div','')
    const name=plans?.find(p=>p.id===b.plan)?.name||b.name
    const stamp=new Date(b.time).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false})
    el(row,'small','批次 '+String(number).padStart(2,'0')+'　'+stamp+'　'+name)
    const names=[...new Set(b.parts.map(p=>p.name.replace(/ #\d+$/,'')))]
    el(row,'b',names.join('、'))
    const missing=b.parts.length-live.length-away.length
    el(row,'span','在场 '+live.length+'　暂藏 '+away.length+(missing?'　未匹配 '+missing:''))
    if(live.length)row.append(action('暂藏本批',[b.id],false))
    if(away.length)row.append(action('恢复本批',[b.id],true))
   }
  }
 }catch(e){status.textContent='批次读取失败 · '+e.message}
}

// Local archives are never sent over OBR. Only a mapped roster can enter a draft.
function validateArchive(data,gm){
 const check=x=>{if(!x)throw Error('存档格式不符，请检查版本和身份')}
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)
 const str=x=>typeof x==='string'&&x.length<100000
 const list=(a,fn)=>Array.isArray(a)&&a.every(fn)
 const fields=(x,names)=>obj(x)&&names.split(' ').every(k=>x[k]==null||str(x[k]))
 check(data?.format==='westmarch/3.5'&&data.gm===gm&&obj(data.book)&&obj(data.notes))
 let b=data.book
 check(Object.entries(data.notes).every(([k,v])=>k.length<500&&str(v)))
 check(list(b.cards||[],x=>fields(x,'id name rank resource skills rituals aspect notes')&&str(x.id)&&str(x.name)))
 check(obj(b.links||{})&&Object.values(b.links||{}).every(str))
 if(!gm)return {book:{cards:b.cards||[],links:b.links||{}},notes:data.notes}
 if(b.monsters!=null){check(Array.isArray(b.monsters));if(b.monsters.length)b.monsters=monsterRows(b.monsters)}
 check(list(b.packs??[],p=>obj(p)&&str(p.key)&&(p.shape==null||['grid','rank','file'].includes(p.shape))&&list(p.rows,r=>obj(r)&&b.monsters?.some(m=>m.name===r.name)&&Number.isInteger(r.count)&&r.count>0)&&p.rows.reduce((n,r)=>n+r.count,0)<=20))
 const validPause=pause=>obj(pause)&&['off','nth','tie','gap','low','actor'].includes(pause.type)&&Number.isInteger(pause.n)&&str(pause.actor)&&(pause.only==null||str(pause.only))&&typeof pause.repeat==='boolean'
 check(b.pauseRule==null||validPause(b.pauseRule))
 check(obj(b.pauseRules??{})&&Object.values(b.pauseRules??{}).every(validPause))
 check(b.scriptBooks==null||list(b.scriptBooks,v=>obj(v)&&str(v.id)&&str(v.name)&&list(v.scenes,str)&&(v.facts==null||list(v.facts,x=>obj(x)&&storyText(x.key,32)&&storyText(x.value,48)))))
 check(b.encounterId==null||str(b.encounterId))
 check(list(b.encounters||[],p=>obj(p)&&str(p.id)&&str(p.name)&&validStoryRoute(p.route)&&list(p.steps,s=>{
  if(!validStoryStep(s))return false
  if(!fields(s,'title actor profile fx motif caption')||!str(s.title)||!str(s.actor)||!str(s.caption)||s.caption.length>44)return false
  if(s.rehearseSeconds!=null&&s.rehearseSeconds!==0&&!rehearsalTimes.includes(s.rehearseSeconds))return false
  if(s.memo!=null&&(!str(s.memo)||s.memo.length>360)||s.flagged!=null&&typeof s.flagged!=='boolean')return false
  const c=s.cue
  if(!c)return true
  return fields(c,'name preset link actor caption effect')&&str(c.name)&&typeof c.stage==='boolean'&&
   (c.preset==='无动效'||Object.hasOwn(villagePresets,c.preset))&&
   (!c.layers||list(c.layers,Number.isFinite)&&c.layers.length===4)&&
   (!c.front||obj(c.front)&&str(c.front.kind)&&str(c.front.map))&&
   (c.stage||Number.isInteger(c.slot)&&c.slot>=-1&&c.slot<stationCues.length&&Number.isInteger(c.bed)&&c.bed>=0&&c.bed<soundscapes.length)
 })))
 check(list(b.profiles||[],u=>fields(u,'id phase key condition alias skill fx face size cue')&&str(u.id)&&str(u.key)&&Number.isInteger(u.mod)&&Math.abs(u.mod)<100))
 check(list(b.reels||[],v=>obj(v)&&str(v.name)&&list(v.lines,l=>obj(l)&&str(l.actor)&&str(l.key)&&Number.isFinite(l.delay)&&l.delay>=0)))
 check(list(b.history||[],h=>obj(h)&&str(h.id)&&str(h.damage)))
 const pair=(a,fn)=>list(a,fn)&&a.length===2
 const ruling=l=>obj(l)&&pair(l.ids,str)&&(!l.names||pair(l.names,str))&&
  (!l.hits||pair(l.hits,h=>!h||str(h.damage)&&typeof h.down==='boolean'))&&
  (!l.estimate||pair(l.estimate,h=>!h||str(h.damage)))
 check(list(b.saves||[],s=>obj(s)&&list(s.log,ruling)&&list(s.past||[],l=>ruling(l)&&str(l.record)&&Number.isInteger(l.round)&&Number.isInteger(l.index)&&pair(l.tot,Number.isFinite))&&
  list(s.units,u=>fields(u,'pilot durability')&&(!u.delegate||str(u.delegate.id)&&Number.isInteger(u.delegate.round)))))
 check(obj(b.keys||{})&&Object.values(b.keys||{}).every(xs=>list(xs,str)))
 check(list(data.songs,s=>obj(s)&&str(s.title)&&str(s.url)&&s.url.startsWith('https://')))
 check(list(data.slots,s=>fields(s,'preset name link actor caption memo effect')&&str(s.name)&&str(s.caption)&&str(s.actor)&&(Object.hasOwn(villagePresets,s.preset)||s.preset==='无动效')&&Number.isInteger(s.bed)&&s.bed>=0&&s.bed<soundscapes.length&&Number.isInteger(s.slot)&&s.slot>=-1&&s.slot<stationCues.length&&(!s.layers||list(s.layers,Number.isFinite))))
 check(list(b.saves||[],s=>obj(s)&&str(s.name)&&Number.isInteger(s.round)&&list(s.units,u=>fields(u,'id phase condition alias skill fx face size kind move object target motif label')&&list(u.extra||[],a=>obj(a)&&['id','target','move','kind','motif'].every(k=>str(a[k])))&&str(u.id)&&str(u.fx)&&str(u.target)&&Number.isInteger(u.mod)&&Math.abs(u.mod)<100&&[0,1].includes(u.side))&&list(s.log,l=>obj(l)&&str(l.summary)&&Array.isArray(l.ids)&&l.ids.length===2&&l.ids.every(str)&&[-1,0,1].includes(l.win)&&list(l.tot,Number.isFinite)&&(!l.hits||list(l.hits,h=>!h||str(h.damage)))&&reviewedRoll(l.pools,l.mods,l.broken,l.override))))
 return data
}
function archiveFile(data){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
 link.download='WestMarch-'+(data.format==='westmarch/script-1'?'Private':data.format==='westmarch/encounter-1'?'Encounter':data.gm?'GM':'PC')+'-'+Date.now()+'.json'
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}

// Portable encounter packages deliberately exclude campaign notes, pilot assignments,
// battle records, private cue memos and external media URLs.
function portableEncounter(plan,pack,monsters=[],profiles=[]){
 const pick=(o,keys)=>Object.fromEntries(keys.split(' ').filter(k=>Object.hasOwn(o,k)).map(k=>[k,o[k]]))
 if(!plan?.name?.trim()||!plan.steps.length)throw Error('请先保存有效的遭遇')
 const links=new Map()
 const steps=plan.steps.map(s=>{
  const t=pick(s,'title actor profile fx motif caption rehearseSeconds')
  if(s.cue){
   t.cue=pick(s.cue,'name preset actor caption effect slot bed stage layers')
   if(s.cue.link){
    if(!links.has(s.cue.link))links.set(s.cue.link,'@rebind-'+(links.size+1))
    t.cue.link=links.get(s.cue.link)
   }
   if(s.cue.front)t.cue.front=skyConfig(s.cue.front)
  }
  return t
 })
 const rows=(pack?.rows||[]).map(r=>pick(r,'name count'))
 const actors=profiles.filter(p=>steps.some(s=>s.profile&&s.profile===p.key&&s.actor===p.id))
 return {format:'westmarch/encounter-1',plan:{name:plan.name,steps},shape:pack?.shape||'grid',rows,
  monsters:monsters.filter(m=>rows.some(r=>r.name===m.name)).map(m=>pick(m,'name mod durability art skill fx')),
  profiles:actors.map(p=>pick(p,'key id phase alias condition mod skill fx face size'))}
}
// Allocate the suffix inside the field limit without splitting a surrogate pair.
function uniquePackageName(name,list,max,reserved){
 const fit=n=>name.slice(0,n).replace(/[\uD800-\uDBFF]$/,'')
 const stem=fit(max)
 let value=stem
 for(let n=2;list.some(p=>p.name===value)||value!==stem&&reserved?.has(value);n++){
  const suffix=' ('+n+')';value=fit(max-suffix.length)+suffix
 }
 return value
}
function mergeEncounter(file,book,aliases,reserved){
 if(file?.format!=='westmarch/encounter-1'||!file.plan||!Array.isArray(file.rows)||!Array.isArray(file.profiles)||!Array.isArray(file.monsters))throw Error('请使用单场遭遇包')
 const id=crypto.randomUUID(),plan={...file.plan,id},pack={key:id,shape:file.shape,rows:file.rows}
 const check={format:'westmarch/3.5',gm:true,notes:{},songs:[],slots:[],book:{encounters:[plan],packs:[pack],profiles:file.profiles,monsters:file.monsters}}
 validateArchive(check,true)
 if(new Set(pack.rows.map(r=>r.name)).size!==pack.rows.length)throw Error('遭遇名单里有重复的模板')
 const safe=portableEncounter(plan,pack,check.book.monsters,check.book.profiles)
 const encounters=book.encounters||[],profiles=[...(book.profiles||[])],library=[...(book.monsters||[])]
 reserved??=new Set(safe.rows.map(r=>r.name))
 const rename=new Map(),oldCount=library.length
 for(const m of safe.monsters){
  // Within a script, the same template variation should keep the same renamed binding.
  const signature=JSON.stringify(m)
  if(aliases?.has(signature)){rename.set(m.name,aliases.get(signature));continue}
  const prior=library.find(p=>p.name===m.name)
  if(prior&&['mod','durability','skill','fx','art'].every(k=>(prior[k]??'')===(m[k]??'')))continue
  const name=uniquePackageName(m.name,library,18,reserved)
  aliases?.set(signature,name)
  rename.set(m.name,name);library.push({...m,name})
 }
 if(library.length>200)throw Error('导入后怪物库将超过 200 项')
 const refs=new Map(),used=new Set()
 for(const row of safe.rows){
  const name=rename.get(row.name)||row.name
  if(used.has(name))throw Error('导入后演员重名，请区分名单模板')
  used.add(name)
  for(let i=0;i<row.count;i++)refs.set(castSlot(row.name,i),castSlot(name,i))
  row.name=name
 }
 const phases=new Map()
 for(const p of safe.profiles){
  const key=crypto.randomUUID()
  phases.set(JSON.stringify([p.key,p.id]),key)
  profiles.push({...p,key,cue:''})
 }
 for(const s of safe.plan.steps){
  if(s.profile)s.profile=phases.get(JSON.stringify([s.profile,s.actor]))||crypto.randomUUID()
  for(const entry of [s,s.cue])if(entry?.actor?.startsWith('@spawn:')){
   if(!refs.has(entry.actor))throw Error('本批演员不在名单内，请核对后再导入')
   entry.actor=refs.get(entry.actor)
  }
 }
 const name=uniquePackageName(safe.plan.name,encounters,32)
 const next={...book,encounterId:id,encounters:[...encounters,{...safe.plan,id,name}],monsters:library,profiles,
  packs:[...(book.packs||[]),{key:id,rows:safe.rows,shape:safe.shape}]}
 return {next,refs,description:name+' · '+safe.plan.steps.length+' 步 · 新增怪物 '+(library.length-oldCount)+' 种 · 需重选外链 '+safe.plan.steps.filter(s=>s.cue?.link).length+' 处'}
}

function exampleEncounter(){
 const name='占位单位'
 const scene=(title,actor,fx,layers,caption)=>({
  title,actor,fx,caption,profile:'',motif:'',
  cue:{name:title,preset:'无动效',stage:true,layers}
 })
 const steps=[
  scene('01 · 预备','','',[38,0,0,0],'占位字幕 A'),
  scene('02 · 登场',castSlot(name,0),'余音',[18,42,10,0],'占位字幕 B'),
  scene('03 · 收束','','墨迹',[0,0,0,0],'占位字幕 C')
 ]
 return portableEncounter({name:'三步试演 · 占位',steps},{shape:'rank',rows:[{name,count:2}]},
  [{name,mod:0,durability:'',art:'',skill:'',fx:''}])
}

// A script is a host-only collection. Each scene still runs through the portable
// encounter importer; add back only explicitly local fields after remapping.
function scriptShelf(book){
 const ids=new Set((book.encounters||[]).map(p=>p.id))
 return (book.scriptBooks||[]).map(s=>({...s,scenes:s.scenes.filter(id=>ids.has(id))})).filter(s=>s.scenes.length)
}
function mergeScript(file,book,motifs){
 if(file?.format!=='westmarch/script-1')throw Error(file?.format==='westmarch/encounter-1'?'单场包请用「配置 → 单场遭遇包」':'请选择技能生成的 private.json')
 if(typeof file.name!=='string'||!file.name.trim()||!Array.isArray(file.scenes)||!file.scenes.length)throw Error('剧名和场次不能为空')
 if(file.name.trim().length>64)throw Error('剧名须为 1–64 字，请先精简剧名')
 let next=book
 const aliases=new Map(),scenes=[]
 // A generated alias in one scene must never consume a real template name in a later scene.
 const reserved=new Set(file.scenes.flatMap(s=>Array.isArray(s?.rows)?s.rows.map(r=>r?.name):[]))
 for(const [i,scene] of file.scenes.entries()){
  try{
   if(!Array.isArray(scene?.plan?.steps)||!scene.plan.steps.length)throw Error('缺少演出步骤')
   const result=mergeEncounter(scene,next,aliases,reserved)
   next=result.next
   const plan=next.encounters.at(-1)
   if(scene.profiles.length||scene.monsters.some(m=>m.art))throw Error('请在导入后绑定本机头像和阶段档案')
   for(const [j,s] of plan.steps.entries()){
    const original=scene.plan.steps[j],c=s.cue
    const fail=reason=>{throw Error('第 '+(j+1)+' 步 · '+reason)}
    if(!s.title.trim()||s.title.length>26)fail('步骤名须为 1–26 字')
    if(s.actor&&!s.actor.startsWith('@spawn:')||s.profile||c?.actor||c?.link)fail('仅支持名单演员与内置素材')
    if(!s.actor&&!c&&!s.fx&&!s.caption.trim())fail('缺少可播放内容')
    if([s.fx,s.motif,c?.effect].some(v=>v&&!motifs.includes(v))||s.motif&&!s.actor)fail('请核对特效和主角')
    if(c?.caption||c?.layers?.some(v=>v<0||v>100))fail('请使用步骤公开字幕与 0–100 的图层值')
    if(original.cue?.front&&(!c?.front?.screen||c.front.map))fail('请使用全屏天气')
    if(original.memo)s.memo=original.memo
    if(original.flagged)s.flagged=true
    restoreStoryStep(s,original)
   }
   const r=scene.pauseRule
   if(r!=null){
    const min=r.type==='nth'?1:r.type==='low'?-99:0
    if(!['nth','tie','gap','low','actor'].includes(r.type)||!Number.isInteger(r.n)||r.n<min||r.n>999||typeof r.repeat!=='boolean')throw Error('暂停条件或阈值无效')
    const target=r.type==='actor'?r.actor:r.only
    if((r.type==='actor'?r.only:r.actor)||(target||r.type==='actor')&&!result.refs.has(target))throw Error('暂停条件引用的单位不在名单中')
    const actor=result.refs.get(target)||''
    const rule={type:r.type,n:r.n,actor:r.type==='actor'?actor:'',only:r.type==='actor'?'':actor,repeat:r.repeat}
    next.pauseRules={...next.pauseRules,[plan.id]:rule}
   }
   scenes.push(plan.id)
  }catch(err){throw Error('第 '+(i+1)+' 场 · '+err.message)}
 }
 importRoutes(file.scenes,next.encounters.slice(-scenes.length))
 const shelf=scriptShelf(book),base=file.name.trim()
 const name=uniquePackageName(base,shelf,64)
 const script={name,id:crypto.randomUUID(),scenes}
 return {script,duplicate:name!==base,next:{...next,encounterId:scenes[0],scriptBooks:[...shelf,script]}}
}

// Serialize saved host changes, never the map, draft inputs or playheads.
// Re-import first in memory to reject any bindings the script format cannot represent.
function scriptSnapshot(script,book,motifs){
 const scenes=script.scenes.map(id=>{
  const plan=book.encounters.find(p=>p.id===id)
  const pack=book.packs?.find(p=>p.key===id)
  const scene=portableEncounter(plan,pack,book.monsters,book.profiles)
  if(plan.route)scene.route=structuredClone(plan.route)
  scene.plan.steps.forEach((s,i)=>{
   const original=plan.steps[i]
   if(original.memo)s.memo=original.memo
   if(original.flagged)s.flagged=true
   restoreStoryStep(s,original)
  })
  const r=book.pauseRules?.[id]
  if(r&&r.type!=='off'){
   const {type,n,repeat,actor,only}=r
   scene.pauseRule={type,n,repeat,actor,only:only||''}
  }
  return scene
 })
 const file={format:'westmarch/script-1',name:script.name,scenes}
 mergeScript(file,{},motifs)
 return file
}
function scriptDemo(){
 const opening=exampleEncounter()
 opening.plan.name='候场与登场'
 const [start,entry]=opening.plan.steps
 start.memo='先核对公开字幕，再试演。此处的提词仅主持人可见。'
 start.rehearseSeconds=3
 entry.flagged=true;entry.rehearseSeconds=0
 entry.memo='等待回应。进入下一步前，请核对本批占位单位。'
 opening.pauseRule={type:'tie',n:1,actor:'',only:entry.actor,repeat:false}
 const closing=exampleEncounter()
 closing.plan.name='余响与收束'
 closing.plan.steps=closing.plan.steps.slice(2)
 closing.plan.steps[0].title='01 · 收束'
 closing.plan.steps[0].memo='所有内容均为占位。试演结束后，现场画面自动恢复。'
 closing.plan.steps[0].cue.front={kind:'云影',screen:true,map:'',density:40,angle:120,wind:40}
 closing.rows=[];closing.monsters=[]
 return {format:'westmarch/script-1',name:'占位剧本 · 两场排演',scenes:[opening,closing]}
}
// Only search titles and deployed names. A search never changes the active encounter.
function sceneSearch(rail,list,plans,packs,panel,element){
 const search=element(rail,'input','scriptSearch')
 list.before(search)
 search.type='search';search.autocomplete='off'
 search.placeholder='场号、场名、步骤或怪物'
 search.setAttribute('aria-label','查找场次')
 const hint=element(rail,'small','scriptMatches')
 hint.setAttribute('role','status')
 list.before(hint)
 const rows=Array.from(list.children)
 const fold=text=>text.normalize('NFKC').toLowerCase()
 const labels=plans.map(p=>fold([p.name,...p.steps.map(s=>s.title),
  ...(packs.get(p.id)?.rows||[]).map(r=>r.name)].join(' ')))
 function filter(){
  const q=fold(search.value.trim()),words=q.split(/\s+/)
  const byNumber=/^\d+$/.test(q)
  panel.classList.toggle('isFinding',!!q)
  let count=0
  rows.forEach((row,i)=>{
   row.hidden=byNumber?Number(q)!==i+1:!words.every(word=>labels[i].includes(word))
   if(!row.hidden)count++
  })
  hint.textContent=!q?'':!count?'没有匹配场次 · Esc 清空':count===1?'回车预览 · 不会播出':count+' 场 · 请选择要预览的场次'
  list.scrollTop=0
 }
 search.oninput=filter
 search.onkeydown=e=>{
  if(e.isComposing)return
  const matches=rows.filter(r=>!r.hidden)
  if(e.key==='Escape'&&search.value){e.preventDefault();e.stopPropagation();search.value='';filter()}
  if(e.key==='ArrowDown'){e.preventDefault();matches[0]?.focus()}
  if(e.key==='Enter'){e.preventDefault();if(matches.length===1)matches[0].click()}
 }
}
function scriptDesk({work,transitionSummary,browse,batches,buttonFactory,book,motifs,active,config,cueCard,pauseTypes,apply,check,sample,position}){
 const {area,button,status}=work(config?'主持人剧本':'场次目录')
 area.dataset.private='true'
 function element(parent,tag,cls,text){
  const el=document.createElement(tag)
  el.className=cls
  if(text!=null)el.textContent=text
  parent.append(el);return el
 }
 const panel=element(area,'section','scriptDesk')
 const shelf=scriptShelf(book)
 let pending=null,request=0,selected=shelf.find(s=>s.scenes.includes(active))||shelf[0]
 let sceneIndex=Math.max(0,selected?.scenes.indexOf(active)??0),stepIndex=0
 const input=element(panel,'div','scriptInput')
 input.hidden=!config||browse&&!!selected
 const upload=element(input,'label','scriptDrop')
 element(upload,'b','','导入主持人包')
 element(upload,'span','','选择或拖入 private.json')
 const file=element(upload,'input','')
 file.type='file';file.accept='.json,application/json';file.setAttribute('aria-label','选择主持人剧本')
 const examples=element(input,'div','scriptExamples')
 function demo(){
  request++;pending=mergeScript(scriptDemo(),book,motifs)
  sceneIndex=stepIndex=0
  show()
 }
 examples.append(buttonFactory('预览两场示例',demo))
 const help=element(input,'details','scriptHelp')
 element(help,'summary','','如何把剧本变成配置？')
 const prompt='请用 $waijing-script 把所附剧本整理成外境战图配置。按原文区分叙事与交锋，标记对白组、等回应、分支前置和去向。分开公开字幕、私密提词和定向线索，未定项留待复查。生成主持人剧本包、中文草稿、核对表和逐场遭遇包。'
 element(help,'p','','将剧本交给 Codex，使用下面的提示。生成的 private.json 含私密提词，仅主持人保管。')
 const copy=element(help,'textarea','')
 copy.readOnly=true;copy.rows=4;copy.value=prompt;copy.setAttribute('aria-label','剧本转换提示')
 help.append(button('复制提示',async()=>{
  try{await navigator.clipboard.writeText(prompt);return '已复制 · 在 Codex 附上剧本并粘贴'}
  catch{copy.focus();copy.select();return '已选中提示，请按 Ctrl+C'}
 }))
 const books=element(panel,'select','scriptSelect')
 books.setAttribute('aria-label','选择剧本')
 for(const s of shelf)books.add(new Option(s.name,s.id))
 books.onchange=()=>{selected=shelf[books.selectedIndex];sceneIndex=stepIndex=0;show()}
 const view=element(panel,'div','scriptView')
 const actions=element(panel,'div','scriptActions')
 function show(){
  const data=pending?.next||book,script=pending?.script||selected
  panel.classList.remove('isFinding')
  panel.classList.toggle('hasScript',!!script)
  books.hidden=!!pending||shelf.length<2
  books.value=selected?.id||''
  view.replaceChildren();actions.replaceChildren()
  if(!script){status.textContent='只在本机备场 · 不会自动投放或播出';return}
  const plans=script.scenes.map(id=>data.encounters.find(p=>p.id===id))
  const count=plans.reduce((n,p)=>n+p.steps.length,0)
  const flags=plans.flatMap((p,i)=>p.steps.flatMap((s,j)=>s.flagged?[[i,j]]:[]))
  const packs=new Map((data.packs||[]).map(p=>[p.key,p]))
  const plan=plans[sceneIndex],pack=packs.get(plan.id)
  const actors=new Map(castOptions(pack))
  const context=storyContext(data,plan)
  const rail=element(view,'div','scriptRail'),page=element(view,'div','scriptPage')
  const index=element(rail,'div','scriptIndex')
  element(index,'small','scriptSummary',plans.length+' 场　/　'+count+' 步')
  if(flags.length){
   const seek=buttonFactory('复查 '+flags.length+' 处',()=>{
    const next=flags.find(([i,j])=>i>sceneIndex||i===sceneIndex&&j>stepIndex)||flags[0]
    ;[sceneIndex,stepIndex]=next
    show()
    const target=view.querySelector('.scriptMemo')
    target.scrollIntoView({block:'nearest'})
   })
   seek.title='逐项查看带旗标的步骤，只核对，不切换现场'
   index.append(seek)
  }
  element(rail,'h3','',script.name)
  const list=element(rail,'div','scriptList')
  for(const [i,p] of plans.entries()){
   const row=buttonFactory('',()=>{
    const found=panel.classList.contains('isFinding')
    sceneIndex=i;stepIndex=0;show()
    if(found)view.querySelector('.scriptPage select').focus()
   })
   row.setAttribute('aria-pressed',String(i===sceneIndex))
   element(row,'span','',String(i+1).padStart(2,'0'));element(row,'b','',p.name)
   const progress=pending?null:position(p)
   element(row,'small','',context.label(p)?'待确认':p.id===active?'当前':progress||p.steps.length+' 步')
   list.append(row)
  }
  if(plans.length>=4)sceneSearch(rail,list,plans,packs,panel,element)
  const on=list.children[sceneIndex]
  list.scrollTop=Math.max(0,on.offsetTop-list.offsetTop-list.clientHeight/2)
  const cast=pack?.rows.map(r=>r.name+' × '+r.count).join('、')||'无预设怪物'
  const rule=data.pauseRules?.[plan.id]
  element(rail,'p','scriptCast','名单　'+cast)
  if(rule&&rule.type!=='off'){
   const ref=rule.actor||rule.only
   element(rail,'p','scriptRule',['暂停',pauseTypes[rule.type].replace('N',rule.n),ref&&(actors.get(ref)||'另绑的参与者，请核对'),rule.repeat?'每次':'一次'].filter(Boolean).join(' · '))
  }
  if(plan.route){
   const exits=plan.route.options?.map(o=>o.label+' → '+o.to)
   const needs=context.label(plan)
   element(rail,'p','scriptRule',[plan.route.mode==='story'?'叙事':plan.route.mode==='battle'?'交锋':'',needs&&'待确认 · '+needs,exits?.join('\n')].filter(Boolean).join('\n'))
  }
  if(config&&!pending){
   const safe=element(rail,'details','scriptBackup')
   element(safe,'summary','','保留手动修改')
   element(safe,'p','','含提词与暂停规则，仅供主持人。仅导出已保存的编排。')
   safe.append(button('导出主持人包',()=>{
    try{
     archiveFile(scriptSnapshot(script,book,motifs))
     return '已生成主持人包，交给剧本技能可继续修订'
    }catch(e){return e.message+'。需完整保留现场绑定时请用战役存档。'}
   }))
  }
  element(page,'small','scriptSummary','第 '+(sceneIndex+1)+' 场　/　'+plan.name)
  const step=element(page,'select','')
  step.setAttribute('aria-label','核对剧本步骤')
  plan.steps.forEach((s,i)=>step.add(new Option((i+1)+' / '+plan.steps.length+'　'+(s.flagged?'⚑ ':'')+timedStepTitle(s),i)))
  step.selectedIndex=stepIndex
  const preview=element(page,'div','packagePreview')
  const draw=cueCard(preview)
  const memo=element(page,'div','scriptMemo')
  step.onchange=()=>{
   stepIndex=step.selectedIndex
   const s=plan.steps[stepIndex]
   draw(s,plan.steps.slice(0,stepIndex).reverse().find(v=>v.cue)?.cue,actors)
   memo.hidden=!s.memo&&!s.flagged&&!s.clue&&!s.group&&!s.hold&&!s.seconds
   memo.textContent=[s.hold&&'等回应 · 保持字幕',s.group&&'对白组 · '+s.group,s.seconds&&'停留 '+s.seconds+' 秒',s.clue&&'私密线索 · '+s.clue.title,s.flagged?'⚑ 待复查':'',s.memo?'私密提词 · '+s.memo:''].filter(Boolean).join('\n')
  }
  step.onchange()
  if(!pending&&config){
   const edit=button('编辑这一步',()=>apply(book,book,plan.id,'edit',stepIndex))
   edit.title='选定此场并打开编排，不会播出'
   edit.className='scriptEdit'
   page.append(edit)
  }
  if(pending){
   const preview=pending
   status.textContent='导入预览 · '+(preview.duplicate?'同名剧本将另存为副本':'确认后新增全剧')+'，从第 '+(sceneIndex+1)+' 场开始'
   actions.append(button('确认导入全剧',()=>{
    if(preview!==pending)return
    apply(book,preview.next,plan.id,'import')
    pending=null;file.value=''
   }),buttonFactory('取消导入',()=>{request++;pending=null;file.value='';sceneIndex=stepIndex=0;show()}))
  }else{
   status.textContent=config?'选场后可编辑或本机试演':'只切换待播方案，保留各场进度'
   if(!config&&active!==plan.id)transitionPreview(page,transitionSummary)(plan)
   const hidden=!config&&batches&&active!==plan.id?batchToggle(page,batches):null
   actions.append(button('选定此场',()=>apply(book,book,plan.id,'pick',null,!!hidden?.checked)))
   if(config){
    actions.append(button('试演此场',()=>apply(book,book,plan.id,'test')))
    if(plan.id===active)actions.append(button('开场检查',()=>{check()}))
   }
  }
 }
 async function load(files){
  const id=++request
  pending=null;show()
  if(!files.length)return
  if(files.length!==1){status.textContent='一次只读一个剧本包';return}
  const source=files[0]
  if(source.size>12000000){status.textContent='请使用 12 MB 以内的剧本包';return}
  status.textContent='正在检查剧本…'
  try{
   const text=await source.text()
   if(request!==id||!panel.isConnected)return
   pending=mergeScript(JSON.parse(text.replace(/^\uFEFF/,'')),book,motifs)
   sceneIndex=stepIndex=0
   show()
  }catch(e){
   pending=null;show()
   status.textContent=e instanceof SyntaxError?'JSON 无法解析，请检查文件':e.message
  }
 }
 file.onchange=()=>{load([...file.files]);file.value=''}
 upload.ondragover=e=>{e.preventDefault();upload.classList.add('over')}
 upload.ondragleave=()=>upload.classList.remove('over')
 upload.ondrop=e=>{e.preventDefault();upload.classList.remove('over');load([...e.dataTransfer.files])}
 if(sample&&!shelf.length)demo();else show()
}

// Scene coordinates determine automatic rows and terrain intersections.
// Attack reach depends on the two rows, not on the distance between tokens.
function fieldRules(){
 const point=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y)
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 const cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)
 function intersects(a,b,c,d){
  return ['x','y'].every(k=>Math.max(Math.min(a[k],b[k]),Math.min(c[k],d[k]))<=Math.min(Math.max(a[k],b[k]),Math.max(c[k],d[k]))+1e-6)
   &&cross(a,b,c)*cross(a,b,d)<=1e-6&&cross(c,d,a)*cross(c,d,b)<=1e-6
 }
 function actions(u){
  const list=[{name:'默认攻击',range:'近战'},{name:'远程攻击',range:'远程'},{name:'防御',range:''}]
  for(const line of (u.skill||'').split('\n')){
   const name=line.trim().slice(0,96)
   if(!name||list.some(a=>a.name===name))continue
   const old=name.match(/射程\s*[:：]?\s*([\d.]+)/)
   const range=/长柄/.test(name)?'长柄':/远程/.test(name)||Number(old?.[1])>1.5?'远程':'近战'
   list.push({name,range})
  }
  return list
 }
 function option(u,name){
  return actions(u).find(a=>a.name===name)||actions({skill:name||''})[3]||actions(u)[0]
 }
 function rank(u,units,pos,g){
  if(['前排','后排'].includes(u.row))return u.row
  const xs=units.filter(v=>v.side===u.side&&point(pos(v.id))).map(v=>pos(v.id).x)
  const lo=Math.min(...xs),hi=Math.max(...xs)
  if(hi-lo<g||!point(pos(u.id)))return '前排'
  return (pos(u.id).x-(lo+hi)/2)*(u.side?-1:1)<0?'后排':'前排'
 }
 function attack(a,b,move,walls,source,target){
  if(!point(a)||!point(b))return {error:'棋子不在场'}
  const contacts=walls.filter(w=>intersects(a,b,w.a,w.b)),shot=move.range==='远程'
  const error=!move.range?'防御无需连线':move.range==='近战'&&source==='后排'?'后排无法近战':
    !shot&&target==='后排'?'前排保护':contacts.some(w=>w.type==='wall')?'阻挡':''
  return {error,cover:!error&&shot&&contacts.some(w=>w.type==='cover')}
 }
 return {actions,option,point,attack,rank,dist}
}
function battleField({obr,curve,bar,read,token,title,act,box,field,note,commit,publish,declareMove,close,tag,own,controls,skills,inspectId}){
 const r=fieldRules(),offline=!obr,mark=tag+'/ground'
 let dpi=offline?140:150,terrain=[],busy=false
 const state=()=>read().state
 const pos=id=>offline&&r.point(state().units.find(u=>u.id===id)?.localPos)?state().units.find(u=>u.id===id).localPos:token(id)?.position
 function rank(u){return r.rank(u,state().units,pos,dpi)}
 function effective(u){
  return rank(u)==='后排'&&state().units.some(v=>v.side===u.side&&!v.down&&token(v.id)&&rank(v)==='前排')?'后排':'前排'
 }
 function label(u){return rank(u)==='后排'&&effective(u)==='前排'?'后排·暴露':rank(u)}
 function options(u){return r.actions({skill:[u.skill,skills(u.id)].filter(Boolean).join('\n')})}
 const walls=()=>offline?(state().ground||[]):terrain
 function collect(all){
  terrain=[]
  for(const item of all){
   const type=item.metadata?.[mark]
   if(!['wall','cover'].includes(type)||item.type!=='CURVE'||item.visible===false||item.points?.length!==2)continue
   const angle=(item.rotation||0)*Math.PI/180
   const [a,b]=item.points.map(p=>({x:item.position.x+p.x*Math.cos(angle)-p.y*Math.sin(angle),y:item.position.y+p.y*Math.cos(angle)+p.x*Math.sin(angle)}))
   if(r.point(a)&&r.point(b))terrain.push({id:item.id,type,a,b})
  }
 }
 async function grid(){
  if(obr){const d=await obr.scene.grid.getDpi();dpi=Number.isFinite(d)&&d>0?d:150}
 }
 function spec(u){return r.option(u,u.move)}
 function check(u,v,move=spec(u)){
  if(!u||!v||u.side===v.side||!token(u.id)||!token(v.id))return {error:'无效目标'}
  if(u.down||v.down)return {error:'棋子已倒地'}
  return r.attack(pos(u.id),pos(v.id),move,walls(),effective(u),effective(v))
 }
 function desc(x){return x.error||(x.cover?'掩体 −1':'可达')}
 function issue(u,v,move=spec(u)){
  const x=check(u,v,move)
  return x.error?title(u.id)+' → '+title(v?.id)+' · '+desc(x):''
 }
 function problem(units,targets=units){
  for(const u of units)for(const action of u.extra||[]){
   const err=issue(u,targets.find(v=>v.id===action.target),r.option(u,action.move))
   if(err)return err
  }
  for(const u of units)if(u.target){
   const err=issue(u,targets.find(v=>v.id===u.target))
   if(err)return err
  }
  return ''
 }
 function impact(a,b,e,dir){
  const i=e.win
  if(i<0)return {}
  const [from,to]=i?[b,a]:[a,b],cover=check(from,to).cover,defend=to.kind==='防御'
  const raw=Math.max(0,Math.floor(e.tot[i]/3)),damage=Math.max(0,raw-Number(cover)-Number(defend))
  const hits=[null,null]
  hits[1-i]={damage:String(damage),down:false,estimate:true}
  const text=[dir==='both'?'':'单向命中',cover?'掩体 −1':'',defend?'防御 −1':'',title(to.id)+' 预计受伤 '+damage].filter(Boolean).join(' · ')
  return {hits,text}
 }
 function step(){
  state().step='attack'
  for(const u of state().units){
   delete u.walked
   if(u.kind&&!u.target)Object.assign(u,{kind:'',move:'',target:'',object:'',motif:''})
   if(u.delegate?.round<=state().round)delete u.delegate
  }
 }
 const action=act('选招连线',()=>open())
 const status=document.createElement('strong')
 let aiming=''
 const strip=document.createElement('div');strip.className='tacticStrip';strip.append(status,action);bar.before(strip)
 function showAim(actor,move,target){
  aiming=move?[title(actor),move.name,target?'→ '+title(target):move.range?'选目标':'自身'].join(' · '):''
  paint()
 }
 function paint(){
  status.textContent=aiming||(offline?'甲方 ▸ 阵线 ◂ 乙方':'点棋子查看与选招')
  action.disabled=read().blocked||busy||!state().units.length
 }
 async function terrainChange(type,a,b,id){
  if(!read().host||read().blocked||busy)throw Error('仅主持人可在攻击前布置地形')
  busy=true;paint()
  try{
   if(offline){
    const ground=state().ground||=[]
    if(id)state().ground=ground.filter(w=>w.id!==id)
    else ground.push({type,a,b,id:crypto.randomUUID()})
    commit(true)
   }else{
    if(await obr.player.getRole()!=='GM')throw Error('需要主持人权限')
    if(id){
     if(!terrain.some(w=>w.id===id))throw Error('地形已经改变')
     await obr.scene.items.deleteItems([id])
    }else{
     const item=curve().name(type==='wall'?'外境 · 阻挡':'外境 · 掩体').layer('DRAWING').metadata({[mark]:type}).points([a,b]).tension(0).closed(false).fillOpacity(0).strokeWidth(8).strokeColor(type==='wall'?'#ec7655':'#60d9ba').strokeOpacity(.96).build()
     await obr.scene.items.addItems([item])
    }
    collect(await obr.scene.items.getItems())
   }
  }finally{busy=false;paint()}
 }
 function open(id,initial){
  if(read().blocked||busy)return
  const list=state().units.filter(u=>token(u.id)),host=read().host
  if(!list.length)return note('请先编队')
  const personal=own(),actors=list.filter(controls)
  if(!actors.length)return note('尚无可控制棋子，请联系主持人')
  const area=box('阵线 · 选招与地形')
  const who=field(area,'行动者',actors.map(u=>[u.id,title(u.id)+' · '+u.id.slice(-4)]),id||(!host&&personal?.id)||inspectId())
  const pane=document.createElement('div')
  pane.className='fieldDesk';area.append(pane)
  let u,choice,mode='',start=null,end=null,target=null
  const el=(tag,txt,cn)=>{let x=document.createElement(tag);x.textContent=txt||'';if(cn)x.className=cn;return x}
  function reset(){
   u=list.find(v=>v.id===who.value)
   mode='';start=end=target=null
   choice=r.option(u,initial||u.move);initial=''
   draw()
  }
  who.onchange=reset
  function draw(){
   pane.replaceChildren()
   const info=el('div','','fieldInfo')
   const run=fn=>async()=>{try{
    if(read().blocked||!state().units.includes(u)||busy)throw Error('场景或阶段已改变，请重开')
    await fn()
   }catch(e){info.textContent=e.message}}
   {
    const menu=el('div','','fieldMenu')
    let options=r.actions({skill:[u.skill,skills(u.id)].filter(Boolean).join('\n')})
    if(!options.some(v=>v.name===choice.name))options.push(choice)
    for(const m of options){
     let b=act(m.name+' · '+(m.range?m.range:'减伤 1'),()=>{choice=m;start=end=target=null;mode='';draw()})
     b.classList.toggle('primary',!mode&&choice.name===m.name);menu.append(b)
    }
    pane.append(menu)
   }
   if(host){
    const tools=el('div','','fieldMenu')
    for(let [key,text] of [['wall','画阻挡'],['cover','画掩体']]){
     const b=act(text,()=>{start=end=target=null;mode=mode===key?'':key;draw()})
     b.classList.toggle('on',mode===key);tools.append(b)
    }
    if(walls().length)tools.append(act('移除地形',()=>{mode=mode==='remove'?'':'remove';start=end=target=null;draw()}))
    pane.append(tools)
   }
   const canvas=el('canvas');canvas.width=960;canvas.height=480
   canvas.className='fieldMap'
   const c=canvas.getContext('2d'),o=pos(u.id)
   const bounds=[...list.map(x=>pos(x.id)),...walls().flatMap(w=>[w.a,w.b])]
   const xs=bounds.map(p=>p.x),ys=bounds.map(p=>p.y)
   const pad=1.4
   const loX=Math.min(...xs,o.x-pad*dpi)-dpi*.5,hiX=Math.max(...xs,o.x+pad*dpi)+dpi*.5
   const loY=Math.min(...ys,o.y-pad*dpi)-dpi*.5,hiY=Math.max(...ys,o.y+pad*dpi)+dpi*.5
   const k=Math.min(960/(hiX-loX),480/(hiY-loY)),ox=480-(hiX+loX)*k/2,oy=240-(hiY+loY)*k/2
   const xy=p=>[ox+p.x*k,oy+p.y*k]
   function line(a,b,color,w){c.beginPath();c.moveTo(...xy(a));c.lineTo(...xy(b));c.strokeStyle=color;c.lineWidth=w;c.stroke()}
   function ring(p,radius,color,fill){
    c.beginPath();c.arc(...xy(p),radius,0,Math.PI*2)
    if(fill){c.fillStyle=fill;c.fill()}
    c.lineWidth=3;c.strokeStyle=color;c.stroke()
   }
   const cell=dpi*k
   if(cell>6){
    c.fillStyle='#47382f'
    for(let x=ox%cell;x<960;x+=cell)c.fillRect(x,0,1,480)
    for(let y=oy%cell;y<480;y+=cell)c.fillRect(0,y,960,1)
   }
   if(!mode&&choice.range)for(const v of list)if(v.side!==u.side&&!check(u,v,choice).error)ring(pos(v.id),26,'#79e2b9','#79e2b922')
   for(const w of walls())line(w.a,w.b,w.type==='wall'?'#ec7655':'#60d9ba',8)
   if(start)ring(start,7,'white','#fcd167')
   if(end)line(start||o,end,'#ffdf85',5)
   if(target)line(o,pos(target.id),'#ffdf85',5)
   for(const v of list){
    const p=pos(v.id),[x,y]=xy(p),clr=v.down?'#888':v.side?'#ff9167':'#ffd682'
    ring(p,19,clr,v===u?'#9a6223':'#201712')
    c.fillStyle='#fff';c.textAlign='center';c.font='bold 21px sans-serif';c.fillText(list.indexOf(v)+1,x,y+7)
    c.font='20px sans-serif';c.fillStyle=clr;c.fillText(label(v)+" "+title(v.id).slice(0,6),x,y+43,132)
   }
   canvas.onclick=ev=>{
    const rect=canvas.getBoundingClientRect(),p={x:((ev.clientX-rect.left)*960/rect.width-ox)/k,y:((ev.clientY-rect.top)*480/rect.height-oy)/k}
    if(mode==='remove')return
    if(mode){if(!start||end){start=p;end=null}else end=p}

    else{
     const v=list.find(x=>r.dist(pos(x.id),p)*k<28)
     if(!v)return
     if(v.side===u.side){if(controls(v)){who.value=v.id;reset()}return}
     if(choice.range)target=v
    }
    draw()
   }
   pane.append(canvas,info)
   let err='',button
   if(mode==='remove'){
    info.textContent='选择要移除的本扩展线段'
    walls().forEach((w,i)=>{const b=act((w.type==='wall'?'阻挡':'掩体')+' '+(i+1),run(async()=>{await terrainChange(null,null,null,w.id);draw()}));const p={x:(w.a.x+w.b.x)/2,y:(w.a.y+w.b.y)/2};c.fillStyle='#fff';c.font='bold 29px sans-serif';c.fillText(i+1,...xy(p));pane.append(b)})
    return
   }
   if(mode){
    info.textContent=(mode==='wall'?'朱红 · 阻断攻击':'青绿 · 远程减伤 1')+'　点两端后确认'
    err=!end||r.dist(start,end)<dpi*.1
    button=act('确认绘制',run(async()=>{await terrainChange(mode,start,end);start=end=null;draw()}))
   }else{
    const opts=el('div','','fieldMenu')
    if(choice.range)for(const v of list.filter(v=>v.side!==u.side)){
     const x=check(u,v,choice),b=act((list.indexOf(v)+1)+' '+title(v.id)+' · '+desc(x),()=>{target=v;draw()})
     b.disabled=!!x.error;b.classList.toggle('on',target===v);opts.append(b)
    }
    err=u.down?'已倒地':choice.range?target?issue(u,target,choice):'点对方棋子或下方目标':''
    info.textContent=err||(choice.range?title(u.id)+' → '+title(target.id)+' · '+desc(check(u,target,choice)):'本轮放弃攻击，受到的每次攻击伤害 −1')
    pane.append(opts)
    button=act(host?(choice.range?'确认连线':'确认防御'):'提交给主持人',run(async()=>{
     const error=choice.range&&issue(u,target,choice)
     if(error)throw Error(error)
     await declareMove({actor:u.id,target:choice.range?target.id:'',move:choice.name,kind:choice.range?'交锋':'防御',motif:u.motif||'素描'})
    }))
   }
   button.className='primary';button.disabled=!!err;pane.append(button)
   pane.append(el('small','甲左乙右 · 近战前排对前排，长柄可从后排出手，远程可越排。朱红阻挡，青绿掩体。'))
  }
  reset()
 }
 return {open,paint,step,collect,grid,check,issue,desc,spec,problem,rank,label,effective,options,impact,r,pos,showAim}
}

// The popover is a local view. Only the main action can commit or propose orders.
const ordersKey=new URLSearchParams(location.search).get('wmOrders')
function ordersWindow(){
 document.body.replaceChildren()
 document.body.className='orderWindow'
 const bc=new BroadcastChannel(ordersKey)
 bc.onmessage=orderCard(document.body,bc)
 bc.postMessage({action:'ready'})
}
// Reuse the very same controls on the local rehearsal map and in the Owlbear popover.
function orderCard(container,bc){
 const box=document.createElement('article')
 container.append(box)
 let last='',view
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&view&&!document.querySelector('dialog[open]'))bc.postMessage({action:'close',version:view.version})
 })
 return ({data})=>{
  if(!Array.isArray(data?.buttons))return
  const serial=JSON.stringify(data)
  if(serial===last)return
  last=serial;view=data
  box.replaceChildren()
  const line=(type,text)=>{
   const el=document.createElement(type);el.textContent=text;box.append(el);return el
  }
  const send=(action)=>bc.postMessage({action,version:data.version})
  const close=line('button','×')
  close.setAttribute('aria-label','关闭地图指令')
  close.onclick=()=>send('close')
  line('strong',data.name)
  line('small',data.info)
  for(const [action,label,disabled,detail] of data.buttons){
   const b=line('button',label);b.disabled=disabled;b.onclick=()=>send(action)
   if(action==='commit')b.className='primary'
   if(action.startsWith('target:')){
    b.className='aimChoice'
    const tag=document.createElement('span');tag.textContent=detail;b.append(tag)
   }
  }
  box.parentNode.scrollTop=0
  bc.postMessage({action:'fit',height:box.offsetHeight,version:data.version})
 }
}
function mapOrders({obr,stage,tactical,read,unit,title,token,own,note,submit,changed,highlight,endArrow,pickTarget,guideAim}){
 if(!stage.localCard&&(!obr||!window.BroadcastChannel))return {select(){},refresh(){},clear(){},aiming:()=>false}
 const id='wm.orders.'+crypto.randomUUID(),bc=stage.localCard||new BroadcastChannel(id)
 let actor='',target='',move='',version=0,queue=Promise.resolve(),sending=false,warning=''
 const can=u=>read().host||own()?.id===u.id
 const list=()=>read().units.filter(u=>token(u.id))
 const choice=u=>tactical.options(u).find(m=>m.name===move)
 function clear(){
  if(!actor)return
  if(move)endArrow(false)
  actor=target=move=warning='';version++
  tactical.showAim()
  guideAim(null)
  stage.badges([])
  if(stage.localCard)return stage.hideCard()
  queue=queue.then(()=>obr.popover.close(id)).catch(()=>{})
 }
 function refresh(){
  if(!actor)return
  const u=unit(actor),v=unit(target)
  if(!u||!token(actor)||read().blocked)return clear()
  const aiming=!!move
  if(!can(u)||u.down||!choice(u))move=target=''
  if(!v||!token(target)||v.side===u.side)target=''
  const m=choice(u),buttons=[]
  tactical.showAim(actor,m,target)
  const enemies=m?.range?list().filter(t=>t.side!==u.side).map(t=>({t,x:tactical.check(u,t,m)})):[]
  const count=enemies.filter(e=>!e.x.error).length
  guideAim(m?{actor,move:m.name,target,count,range:m.range,error:target?tactical.issue(u,v,m):''}:null)
  // Rank, cover and eligibility can change while the same token stays selected.
  if(aiming){
   if(m&&target&&!tactical.issue(u,v,m))highlight(actor,target,m)
   else endArrow(false)
  }
  let info=['拼点 '+sign(u.mod),unitCondition(u),u.fx,u.move,u.target&&token(u.target)?'→ '+title(u.target):''].filter(Boolean).join(' · ')
  if(!can(u))info=[info,u.skill,'仅查看 · 选择自己的棋子下令'].filter(Boolean).join('\n')
  else if(!u.down){
   if(m&&!m.range){
    info='防御 · 放弃本轮攻击，每次受击预计减伤 1'
    buttons.push(['commit',read().host?'确认防御':'提交给主持人',sending],['back','重选招式'])
   }else if(m){
    const err=target?tactical.issue(u,v,m):''
    const match=target&&!err?(v.target===actor?'双方对拼':v.kind==='防御'?'单向攻击 · 对方防御':'单向攻击'):''
    info=m.name+' · '+(target?[title(target),tactical.desc(tactical.check(u,v,m)),match].filter(Boolean).join(' · '):count?'点亮起的敌人或名字 ('+count+')':'无可达目标，请重选')
    if(target)buttons.push(['commit',read().host?'确认攻击':'提交给主持人',!!err||sending])
    if(target)buttons.push(['retarget','换目标'])
    buttons.push(['back','重选招式'])
    if(!target)for(const {t,x} of enemies.sort((a,b)=>Number(!!a.x.error)-Number(!!b.x.error))){
     const duplicate=enemies.some(e=>e.t!==t&&title(e.t.id)===title(t.id))
     buttons.push(['target:'+t.id,title(t.id)+(duplicate?' · '+t.id.slice(-4):''),!!x.error||sending,t.down?'已倒地':tactical.label(t)+' · '+tactical.desc(x)])
    }
   }else{
    const back=tactical.effective(u)==='后排'
    if(back)info+=' · 后排无法近战'
    tactical.options(u).forEach((m,i)=>buttons.push(['pick'+i,m.name+' · '+(m.range||'减伤 1'),sending||m.range==='近战'&&back]))
    if(read().host)for(const row of ['自动','前排','后排'])buttons.push(['row'+row,(u.row||'自动')===row?'✓ '+row:row])
   }
  }
  bc.postMessage({version,name:title(actor)+' · '+tactical.label(u),info:warning||info||'选择行动',buttons})
  stage.badges(list().map(t=>{
   const enemy=t.side!==u.side,x=m?.range&&enemy?tactical.check(u,t,m):null
   return {id:t.id,side:t.side,active:t.id===actor||t.id===target,valid:x?!x.error:null,
    text:t.down?'已倒地':tactical.label(t)+(x?' · '+tactical.desc(x):'')}
  }))
 }
 function select(next){
  if(!unit(next)||read().blocked||sending)return
  const u=unit(actor),v=unit(next)
  warning=''
  if(u&&choice(u)?.range&&v.side!==u.side){
   target=next;version++;return refresh()
  }
  if(next===actor){refresh();return}
  if(actor)clear()
  actor=next;version++;refresh()
  if(stage.localCard)return stage.showCard(next)
  const rev=version
  queue=queue.then(async()=>{
   if(rev!==version)return
   const [p,w,h,others]=await Promise.all([obr.viewport.transformPoint(token(next).position),obr.viewport.getWidth(),obr.viewport.getHeight(),
    Promise.all(list().filter(t=>t.id!==next).map(t=>obr.viewport.transformPoint(token(t.id).position)))])
   if(rev!==version)return
   const anchorPosition=orderAnchor(p,others,w,h,true)
   await obr.popover.open({id,url:'/index.html?wmOrders='+id,width:238,height:238,anchorReference:'POSITION',anchorPosition,transformOrigin:{horizontal:'LEFT',vertical:'TOP'},disableClickAway:true})
  }).catch(()=>{clear();note('浮窗未打开，请使用侧栏选招')})
 }
 bc.onmessage=async({data})=>{
  const u=unit(actor),a=data.action
  if(a==='ready')return refresh()
  if(data.version!==version||!u||sending)return
  if(a==='fit'){
   if(obr?.popover.setHeight&&Number.isFinite(data.height)){
    const height=Math.max(78,Math.min(238,data.height))
    queue=queue.then(()=>data.version===version?obr.popover.setHeight(id,height):undefined).catch(()=>{})
   }
   return
  }
  if(a==='close')return clear()
  if(!can(u)||u.down||read().blocked)return
  if(a.startsWith('target:')){
   const id=a.slice(7),m=choice(u)
   if(m?.range&&token(id)&&!tactical.issue(u,unit(id),m))pickTarget(id)
   return
  }
  warning='';version++
  if(a==='retarget'||a==='back'){
   const hadTarget=!!target
   target='';if(a==='back')move=''
   endArrow(false)
   return hadTarget?pickTarget(actor):refresh()
  }
  if(read().host&&['row自动','row前排','row后排'].includes(a)){
   u.row=a.slice(3);changed();return refresh()
  }
  if(a.startsWith('pick')){
   const m=tactical.options(u)[Number(a.slice(4))]
   if(!m)return
   move=m.name;target='';endArrow(false)
   return refresh()
  }else if(a!=='commit')return
  const m=choice(u),v=unit(target)
  if(!m||m.range&&(!v||tactical.issue(u,v,m)))return refresh()
  const rev=version
  sending=true
  try{
   await submit({actor,target,move,kind:m.range?'交锋':'防御',motif:u.motif||'素描'})
   if(rev===version){clear();if(v)highlight(u.id,v.id,read().host?undefined:m)}
  }catch(e){warning=e.message}finally{sending=false;refresh()}
 }
 window.addEventListener('pagehide',clear)
 return {select,clear,refresh,aiming:()=>!!move}
}
// Prefer a position beside the actor. Leave other visible tokens clickable.
function orderAnchor(p,others,w,h,room=false){
 const left=p.x-308,right=p.x+70,below=p.y+78,above=p.y-316
 const xs=p.x>w/2?[left,right]:[right,left]
 const candidates=xs.flatMap(x=>[[x,p.y-150],[x,above],[x,below]])
 candidates.push([p.x-119,below],[p.x-119,above])
 const rail=room&&w>=1200?Math.min(504,Math.max(330,Math.floor((w-390)*.31))):0
 if(rail)candidates.push([rail+34,68],[w-rail-328,68],[w/2-119,68],[w/2-119,h-310])
 // Search the free lane behind a tight formation before covering a pawn.
 for(const x of [rail+30,w/2-119,w-rail-(rail?316:268)]){
  for(const y of [8,h-246,h/2-119,p.y-120])candidates.push([x,y])
 }
 let best,score=Infinity
 for(const [x,y] of candidates){
  const a=Math.max(8,Math.min(w-246,x)),b=Math.max(8,Math.min(h-246,y))
  const overlaps=t=>t.x>a-51&&t.x<a+289&&t.y>b-60&&t.y<b+298
  const toolbar=room&&Math.abs(a+119-p.x)<232&&b<p.y+128&&b+238>p.y+48
  const onPanel=rail&&(a<rail+25||a+238>w-rail-70)
  const covers=t=>t.x>a-35&&t.x<a+273&&t.y>b-35&&t.y<b+273
  const cost=Number(overlaps(p))*100+others.filter(covers).length*18+others.filter(overlaps).length*3+Number(toolbar)*8+Number(onPanel)*25+
   (Math.hypot(a+119-p.x,b+119-p.y)+Math.abs(a-x)+Math.abs(b-y))/Math.max(1,w+h)
  if(cost<score){best={left:a,top:b};score=cost}
 }
 return best
}

// Local rehearsal. No SDK, network, scene writes or room data.
function practiceMap({root,read,token,title,select,refresh,enabled}){
 const pulses=vitalFeedback()
 document.body.classList.add('arenaMode')
 document.title='外境 · 阵线演练'
 const board=document.createElement('section')
 board.className='practiceMap'
 board.innerHTML=`<header><button data-panel="left">编队</button><strong>外 境　 /　阵 线 演 练</strong><button data-panel="right">详情</button></header>
  <div class="parquet"><canvas></canvas><div class="orderWindow" hidden></div></div>
  <footer><span>点棋子选招　·　拖动换位</span><button>结算交锋</button></footer>`
 document.body.append(board)
 const court=board.querySelector('.parquet'),card=court.querySelector('.orderWindow')
 const canvas=court.querySelector('canvas'),ctx=canvas.getContext('2d')
 const go=board.querySelector('footer button'),hint=board.querySelector('footer span')
 const buttons=new Map()
 let actor='',sky=null,badges=[],cast=null,frame=0,drag=null
 const localCard={postMessage:data=>receive({data})}
 const receive=orderCard(card,{postMessage:data=>localCard.onmessage?.({data})})
 const project=p=>({x:Math.max(38,Math.min(court.clientWidth-38,p.x*court.clientWidth/1296)),
  y:Math.max(64,Math.min(court.clientHeight-108,p.y*court.clientHeight/540))})
 const position=id=>project(read().field.pos(id))
 function showCard(id){
  actor=id
  const others=read().state.units.filter(u=>token(u.id)&&u.id!==id).map(u=>position(u.id))
  const {left,top}=orderAnchor(position(id),others,court.clientWidth,court.clientHeight)
  card.style.left=left+'px';card.style.top=top+'px';card.hidden=false
 }
 function hideCard(){actor='';card.hidden=true}
 function draw(){
  frame=0
  const w=court.clientWidth,h=court.clientHeight,d=Math.min(devicePixelRatio,2)
  if(!w||!h)return
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
   canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
  }
  ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h)
  for(const wall of read().state.ground||[]){
   const a=project(wall.a),b=project(wall.b)
   ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y)
   ctx.strokeStyle='#140d0b';ctx.lineWidth=6;ctx.stroke()
   ctx.strokeStyle=wall.type==='wall'?'#ef7a5a':'#6ed2b2';ctx.lineWidth=3;ctx.stroke()
  }
  const now=Date.now()
  if(sky){
   paintVillage(ctx,w,h,sky,now%3600000);paintFront(ctx,w,h,sky.front,now%3600000)
   if(sky.show)stageTitle(ctx,w,h,sky.show,token(sky.show.actor)?position(sky.show.actor):null)
  }
  const health=read().state.units.filter(u=>token(u.id)).map(u=>({
   ...pawnVitals(u,u.id===read().inspection),...position(u.id),rx:34,ry:34,gap:28
  }))
  if(cast?.preview&&cast.ids.every(token))drawEncounter(ctx,{...cast,points:cast.ids.map(position),arrows:enabled()},Math.min(now-cast.start,420),w,h)
  const reserved=drawVitals(ctx,health,w,h)
  if(cast&&!cast.preview&&cast.ids.every(token)){
   const age=Math.max(0,now-cast.start)
   const winner=cast.roll.win
   if(winner===0||winner===1){
    const loser=cast.ids[1-winner],btn=buttons.get(loser)
    const [dx,dy]=recoilOffset(position(cast.ids[winner]),position(loser),age)
    if(btn)btn.style.translate=dx+'px '+dy+'px'
   }
   if(age>2500)cast=null
   else drawEncounter(ctx,{...cast,points:cast.ids.map(position),arrows:enabled()},age,w,h,health)
  }
  if(badges.length)drawOrderBadges(ctx,badges.filter(b=>token(b.id)).map(b=>({...b,...position(b.id)})),w,h,reserved)
  if(pulses(ctx,health,w,h)||sky||cast&&(!cast.preview||now-cast.start<420))redraw()
 }
 function redraw(){if(!frame)frame=requestAnimationFrame(draw)}
 function place(){
  for(const [id,btn] of buttons){
   const p=position(id)
   btn.style.left=p.x+'px';btn.style.top=p.y+'px'
  }
  if(actor&&token(actor))showCard(actor)
  redraw()
 }
 function addUnit(id){
  const btn=document.createElement('button')
  btn.className='pawn';btn.dataset.unit=id
  btn.append(document.createElement('span'),document.createElement('small'))
  btn.onpointerdown=e=>{
   if(e.button||drag||read().blocked)return
   const p=position(id)
   drag={id,x:e.clientX,y:e.clientY,p,moved:false}
   btn.setPointerCapture(e.pointerId)
  }
  btn.onpointermove=e=>{
   if(drag?.id!==id||read().blocked)return
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   if(!drag.moved&&Math.hypot(dx,dy)<5)return
   drag.moved=true
   const u=read().state.units.find(v=>v.id===id)
   if(!u)return
   const p=drag.p
   u.localPos={x:1296*clamp((p.x+dx)/court.clientWidth),y:540*clamp((p.y+dy)/court.clientHeight)}
   refresh()
  }
  btn.onpointerup=()=>{
   if(drag?.id!==id)return
   const moved=drag.moved;drag=null
   if(!moved)select([id])
  }
  btn.onlostpointercapture=btn.onpointercancel=()=>{drag=null}
  btn.onclick=e=>{if(!e.detail)select([id])}
  court.append(btn);buttons.set(id,btn)
  return btn
 }
 function sync(){
  const {state,blocked,field,inspection}=read()
  const list=state.units.filter(u=>token(u.id))
  for(const [id,btn] of buttons)if(!list.some(u=>u.id===id)){btn.remove();buttons.delete(id)}
  for(const u of list){
   const btn=buttons.get(u.id)||addUnit(u.id),i=token(u.id).index
   btn.style.backgroundPosition=(i%3)*50+'% '+(i>2?100:0)+'%'
   btn.dataset.side=u.side
   btn.setAttribute('aria-label',title(u.id))
   btn.setAttribute('aria-pressed',String(inspection===u.id))
   btn.classList.toggle('down',!!u.down)
   btn.firstChild.textContent=title(u.id)
   const last=state.log.filter(l=>l.ids.includes(u.id)).at(-1)
   const result=last&&(last.win<0?'平':last.ids[last.win]===u.id?'胜':'败')
   btn.lastChild.textContent=u.down?'倒地':u.kind==='防御'?'防御':result&&!blocked?result+' · '+last.tot[last.ids.indexOf(u.id)]:field.label(u)
   btn.title=[title(u.id),field.label(u),u.durability&&'耐久 '+u.durability,unitCondition(u),u.skill,u.fx].filter(Boolean).join(' · ')
  }
  const ready=list.some(u=>token(u.target))
  go.disabled=blocked||!ready
  go.textContent=blocked?'交锋中':'结算交锋'
  hint.textContent=blocked?'交锋演出中':ready?'点棋子更改行动　·　拖动换位':'点棋子选招　·　拖动换位'
  place()
 }
 go.onclick=()=>$('settle').click()
 board.querySelectorAll('header button').forEach(el=>el.onclick=()=>{
  const side=el.dataset.panel
  document.body.classList.toggle('show-'+side)
  if(innerWidth<=1050)document.body.classList.remove(side==='left'?'show-right':'show-left')
 })
 court.onpointerdown=e=>{
  if(e.target===court)select([])
  if(innerWidth<=1050)document.body.classList.remove('show-left','show-right')
 }
 new ResizeObserver(place).observe(court)
 return {localCard,showCard,hideCard,sync,open:async()=>{},
  play(data){cast={...data,roll:data.preview?{win:-1}:reviewedRoll(data.pools,data.mods,data.broken,data.override)};redraw()},
  stop(){cast=null;for(const b of buttons.values())b.style.translate='';redraw()},
  climate(value){sky=value;redraw()},
  badges(next){badges=next;redraw()}
 }
}

// GM-only test setup. Keep the original on this device, outside scene metadata.
// The public drill id links a refreshed action window to that one saved scene.
async function fiveAside({obr,buildImage,buildLabel,key,uid,state,items,restore,guard,commit,dirty}){
 const session=state.drill||crypto.randomUUID(),tag=key+'/stand-in'
 const storage=key+'/five/'+uid+'/'+session
 const api=obr?.scene.items
 if(restore&&!state.drill)throw Error('尚未开始测试')
 let record=state.drill?JSON.parse(localStorage.getItem(storage)||'null'):null
 if(state.drill&&!record)throw Error('请在开启本次 5v5 的主持人浏览器操作，原现场保存在那里')
 if(obr&&await obr.player.getRole()!=='GM')throw Error('仅主持人能重置')
 const [scene,meta]=obr?await Promise.all([api.getItems(),obr.scene.getMetadata()]):[items,{}]
 if(!guard()||(meta[key]?.drill||'')!==(obr?state.drill||'':''))throw Error('场景已变化，请刷新后再试')
 const byId=new Map(scene.map(t=>[t.id,t]))
 const owned=t=>t?.metadata?.[tag]===session
 const movable=t=>t&&!t.locked&&!t.attachedTo&&t.visible!==false&&(owned(t)||t.type==='IMAGE'&&t.layer==='CHARACTER')&&Number.isFinite(t.position?.x+t.position?.y)
 const bound=state.units.filter(u=>!obr||movable(byId.get(u.id))&&!owned(byId.get(u.id)))
 const original=[0,1].flatMap(side=>bound.filter(u=>u.side===side).slice(0,5))
 if(!record)record={before:state,shared:meta[key]||null,dirty,positions:original.map(({id})=>[id,byId.get(id).position]),roster:original,extra:[],offline:obr?null:items}
 const layout=new Map(),add=[],temps=new Set(record.extra.map(t=>t.id))
 const display=restore?record.before:{units:[],log:[],round:0,step:'attack',order:[],drill:session,
  ground:state.ground||[],theme:state.theme,weather:state.weather}
 let offline=record.offline?.slice()
 if(restore){
  for(const [id,p] of record.positions)if(byId.has(id))layout.set(id,p)
 }else{
  let mid={x:648,y:270},wide=442,deep=170,dpi=140
  if(obr){
   const vp=obr.viewport
   const [w,h,grid]=await Promise.all([vp.getWidth(),vp.getHeight(),obr.scene.grid.getDpi()])
   dpi=grid||150
   const rail=w>=1200?Math.min(504,Math.max(330,Math.floor((w-390)*.31)))+85:40
   const [center,edge]=await Promise.all([vp.inverseTransformPoint({x:w/2,y:h/2}),vp.inverseTransformPoint({x:w-rail,y:h*.83})])
   if(!Number.isFinite(center?.x+center?.y+edge?.x+edge?.y))throw Error('无法读取当前视野，请稍后重试')
   mid=center
   wide=Math.max(3.2*dpi,Math.min(6*dpi,Math.abs(edge.x-mid.x)*.82))
   deep=Math.max(1.7*dpi,Math.min(3.5*dpi,Math.abs(edge.y-mid.y)*.90))
  }
  for(const side of [0,1]){
   const team=record.roster.filter(u=>u.side===side)
   for(let i=0;i<5;i++){
    const rear=i%2===1
    const p={x:mid.x+(side?1:-1)*wide*(rear?1:.48),y:mid.y+deep*(i-2)/2}
    const source=team[i],base=source&&byId.get(source.id)
    let actor
    if(source&&(!obr||movable(base))){
     actor=state.units.find(u=>u.id===source.id)||source
     layout.set(source.id,p)
    }else{
     const label=(side?'乙':'甲')+' · 0'+(i+1)
     const old=record.extra.find(t=>t.slot===side*5+i&&(!obr||owned(byId.get(t.id))))
     const id=old?.id||crypto.randomUUID()
     if(!old)record.extra.push({slot:side*5+i,id})
     actor={id,alias:label,mod:0}
     if(!obr)offline.push({id,index:side*3+i%3,position:p,name:label})
     else if(old)layout.set(id,p)
     else{
      // Copy only the visible artwork and grid, never another item's attachments,
      // ownership, scripts, permissions or third-party metadata.
      const pool=team.concat(record.roster).map(u=>byId.get(u.id)).filter(t=>movable(t)&&t.image?.url&&t.grid)
      const template=pool[i%pool.length]
      const piece=template?buildImage(template.image,template.grid).scale(template.scale||{x:1,y:1}):
       buildLabel().fontSize(Math.max(14,Math.round(dpi*.22))).padding(12).fillColor(side?'#ffb399':'#ffda87').backgroundColor('#201719').backgroundOpacity(1)
      add.push(piece.id(id).position(p).layer('CHARACTER').name(label).plainText(label).metadata({[tag]:session}).build())
     }
    }
    const {id,mod=0,skill='',alias='',face='',size=''}=actor
    const durability=readDurability(source?.durability)?editDurability(source.durability,'full'):'3｜3｜3'
    display.units.push({id,side,mod,alias,face,size,skill,...(actor.pilot?{pilot:actor.pilot}:{}),durability,fx:'',target:'',row:'自动',kind:'',move:'',phase:'',condition:'',down:false,...(obr?{}:{localPos:p})})
   }
  }
  localStorage.setItem(storage,JSON.stringify(record))
 }
 const moved=scene.filter(t=>layout.has(t.id)&&movable(t))
 const originalPos=new Map(moved.map(t=>[t.id,{...t.position}]))
 const update=(list,points)=>list.length?api.updateItems(list,draft=>{for(const t of draft)t.position={...points.get(t.id)}}):Promise.resolve()
 const remove=scene.filter(t=>owned(t)&&temps.has(t.id)&&!layout.has(t.id))
 let touched=false
 try{
  if(!guard())throw Error('场景已切换')
  if(api){
   if(add.length)await api.addItems(add)
   if(!guard())throw Error('场景已切换')
   await update(moved,layout);touched=true
   if(remove.length&&guard())await api.deleteItems(remove.map(t=>t.id))
  }
  const next=api?await api.getItems():offline
  if(!guard())throw Error('场景已切换')
  if(!restore&&display.units.some(u=>!next.some(t=>t.id===u.id)))throw Error('测试棋子没有全部写入')
  await commit(display,next,restore?record:null)
 }catch(err){
  if(api&&guard()){
   // Never roll back an unrelated token after a scene switch.
   const current=await api.getItems()
   if(guard()&&touched)await update(current.filter(t=>originalPos.has(t.id)&&movable(t)),originalPos)
   const disposable=current.filter(t=>owned(t)&&add.some(v=>v.id===t.id))
   if(guard()&&disposable.length)await api.deleteItems(disposable.map(t=>t.id))
   const missing=remove.filter(t=>!current.some(v=>v.id===t.id))
   if(guard()&&missing.length)await api.addItems(missing)
  }
  throw err
 }
 if(restore)localStorage.removeItem(storage)
}

// Shared turn rules and view models. No DOM or Owlbear calls.
function roundTools(){
 const next=s=>(s.round||0)+1
 const controller=(u,s)=>u?.delegate?.round===next(s)?u.delegate.id:u?.pilot||''
 const open=p=>p&&['sending','pending','withdrawing','accepted','unconfirmed'].includes(p.status)
 const matched=(u,p)=>!!u&&[u,...(u.extra||[])].some(a=>a.kind===p.kind&&a.move===p.move&&(a.target||a.object||'')===p.target)
 const label={sending:'发送中',pending:'待主持人确认',accepted:'已采纳 · 等待发布',locked:'已锁定',returned:'已退回',withdrawn:'已撤回',withdrawing:'撤回中',expired:'已过期',done:'已结算',unconfirmed:'未收到回执 · 可重发'}
 function receipt(entry){
  if(!entry)return ''
  return [label[entry.status],entry.reason].filter(Boolean).join(' · ')
 }
 function issue(p,ctx){
  const {state,token,check}=ctx,u=state.units.find(v=>v.id===p.actor)
  if(p.round!==next(state)||p.reset!==(state.resetId||''))return '本轮已结束'
  if(!u||!token(p.actor))return '行动者已离场'
  if(!p.user||controller(u,state)!==p.user)return '控制权已变更'
  if(u.down)return '行动者已倒地'
  if(p.target&&!token(p.target))return '目标已离场'
  if(p.kind==='交锋'||p.kind==='拦截'){
   const v=state.units.find(v=>v.id===p.target)
   if(!v||u.side===v.side)return '目标不在对方编队'
   return check(u,v,p.move)
  }
  return ''
 }
 function summary(s,units,problem,proposals){
  const rows=units.filter(u=>!u.down).map(u=>{
   const proposal=proposals.find(p=>p.actor===u.id)
   const error=problem(u)
   const ready=!!(u.target||u.extra?.length||u.kind&&!['交锋','拦截'].includes(u.kind))&&!error
   return {id:u.id,player:!!controller(u,s),ready,error,proposal}
  })
  const tally=group=>[group.filter(r=>r.ready).length,group.length].join('/')
  return {rows,players:tally(rows.filter(r=>r.player)),gm:tally(rows.filter(r=>!r.player)),
   invalid:rows.filter(r=>r.error),idle:rows.filter(r=>!r.ready&&!r.error)}
 }
 const pending=l=>l?.estimate?.findIndex((h,i)=>h&&(!l.hits?.[i]||l.hits[i].damage===''))??-1
 // A compact copy of previous outcomes keeps unresolved estimates available
 // after the full dice log rotates. Previously confirmed entries can be trimmed.
 function archive(s){
  const rows=[...(s.past||[])]
  for(const [index,l] of s.log.entries()){
   if(!l.estimate?.some(Boolean)&&!l.hits?.some(Boolean))continue
   const {ids,names,tot,win,estimate,hits,record,direct}=l
   rows.push({record:record||JSON.stringify([s.round,index,ids,l.pools]),round:s.round,index,ids,names,tot,win,estimate,hits,direct})
  }
  return rows.filter((l,i)=>pending(l)>=0||i>=rows.length-12)
 }
 function fit(payload,limit=14500){
  const size=()=>new TextEncoder().encode(JSON.stringify(payload)).length
  while(size()>limit){
   const i=(payload.past||[]).findIndex(l=>pending(l)<0)
   if(i<0)throw Error('战局记录过大，请先处理待裁定伤害或精简公开资料')
   payload.past.splice(i,1)
  }
  return payload
 }
 function shouldPause(rule,step,tot,participants,resolveActor){
  if(!rule||rule.type==='off')return false
  // Older saves kept the first menu choice in actor even for unfiltered rules.
  const bound=rule.type==='actor'?rule.actor:rule.only
  if(bound&&!participants.includes(resolveActor(bound)))return false
  switch(rule.type){
   case 'actor':return !!bound
   case 'nth':return step===rule.n
   case 'tie':return tot[0]===tot[1]
   case 'gap':return Math.abs(tot[0]-tot[1])<=rule.n
   case 'low':return Math.min(...tot)<=rule.n
   default:return false
  }
 }
 return {shouldPause,next,controller,open,matched,label,receipt,issue,summary,pending,archive,fit}
}

// A proposal is public. Only the room transport identifies its sender.
// GM drafts stay local until publish(), including when an acknowledgement is sent.
function actionExchange({obr,tools,context,channel,update,note}){
 const inbox=[],sent=new Map(),accepted=new Map(),timeouts=new Map()
 let peers=[],generation=0,serial=Promise.resolve()
 const remote=data=>obr.broadcast.sendMessage(channel,data,{destination:'REMOTE'})
 function reset(){peers=[];clear()}
 function clear(){
  generation++;inbox.length=0;sent.clear();accepted.clear()
  for(const t of timeouts.values())clearTimeout(t)
  timeouts.clear()
 }
 function party(list){peers=Array.isArray(list)?list.filter(p=>p?.connectionId&&p.id):[]}
 async function connect(){
  if(!obr)return
  const version=generation
  const list=await obr.party.getPlayers().catch(()=>[])
  if(version===generation)party(list)
 }
 if(obr)obr.party.onChange(party)
 function roster(){
  return Array.from(new Map(peers.filter(p=>p.role==='PLAYER').map(p=>[p.id,p])).values())
 }
 function name(id){
  const p=peers.find(p=>p.id===id)
  return p?(p.name||'玩家')+' · '+id.slice(-5):'离线 · '+id.slice(-5)
 }
 const issue=p=>tools.issue(p,context())
 function ack(p,status,reason=''){
  if(!obr||!p.sender)return
  const change=p.adjusted?{target:p.target,kind:p.kind,move:p.move,motif:p.motif}:null
  remote({type:'receipt',to:p.sender,id:p.id,actor:p.actor,status,reason,change}).catch(()=>note('回执发送失败，请让玩家核对行动'))
 }
 function clearTimer(id){clearTimeout(timeouts.get(id));timeouts.delete(id)}
 function set(p,status,reason=''){
  clearTimer(p.id);p.status=status;p.reason=reason
 }
 function remove(p,status,reason,edit){
  const i=inbox.indexOf(p)
  if(i<0)return
  inbox.splice(i,1)
  if(edit&&edit!==p){
   const {target,kind,move,motif}=edit
   Object.assign(p,{target,kind,move,motif,adjusted:true})
   reason='主持人已调整'
  }
  if(status==='accepted')accepted.set(p.actor,p)
  ack(p,status,reason)
 }
 function closeRound(){
  for(const p of inbox.slice())remove(p,'expired','本轮已开始结算')
  for(const p of accepted.values())ack(p,'locked','本轮已开始结算')
  accepted.clear()
 }
 function afterPublish(payload){
  for(const [actor,p] of accepted){
   if(p.round<=payload.round||tools.matched(payload.units.find(u=>u.id===actor),p)){
    ack(p,'locked');accepted.delete(actor)
   }
  }
 }
 function changed(){
  const {state}=context()
  for(const [actor,p] of accepted){
   const u=state.units.find(u=>u.id===actor)
   if(!tools.matched(u,p)||tools.controller(u,state)!==p.user){
    ack(p,'returned','主持人已修改编排');accepted.delete(actor)
   }
  }
 }
 function sync(state,user){
  for(const [actor,p] of sent){
   const u=state.units.find(v=>v.id===actor)
   if(p.reset!==(state.resetId||'')||!u){clearTimer(p.id);sent.delete(actor);continue}
   if(p.round<=state.round){
    if(p.round<state.round){clearTimer(p.id);sent.delete(actor);continue}
    const attack=['交锋','拦截'].includes(p.kind)
    const completed=state.log.some(l=>l.ids.includes(actor)&&l.ids.includes(p.target))
    if(['locked','accepted'].includes(p.status)){
     if(completed||!attack&&!state.cast)set(p,'done')
     else if(state.cast||tools.matched(u,p))set(p,'locked')
     else set(p,'expired','未在本轮结算')
    }else if(tools.open(p)){
     set(p,'expired','本轮已结束')
    }
   }else if(tools.controller(u,state)!==user){clearTimer(p.id);sent.delete(actor)}
   else if(['accepted','pending','unconfirmed','sending'].includes(p.status)&&tools.matched(u,p))set(p,'locked')
   else if(p.status==='locked'&&!tools.matched(u,p))set(p,'returned','已更改，请核对')
  }
 }
 async function send(proposal,cancel=false){
  const ctx=context(),{user,valid,state,stamp,blocked}=ctx
  if(blocked)throw Error('结算中，请稍后再试')
  if(!stamp)throw Error('请等待主持人发布编队')
  const actor=proposal.actor,previous=sent.get(actor)
  const p=cancel?previous:{...proposal,user,id:crypto.randomUUID(),round:tools.next(state),reset:state.resetId||''}
  if(cancel&&(!p||!['pending','unconfirmed'].includes(p.status)))throw Error('当前提案无法撤回')
  if(!cancel){
   if(!valid(proposal))throw Error('请选择有效的行动与目标')
   const err=tools.issue(p,ctx)
   if(err)throw Error(err)
  }
  if(previous)clearTimer(previous.id)
  sent.set(actor,p)
  set(p,cancel?'withdrawing':'sending')
  timeouts.set(p.id,setTimeout(()=>{
   if(sent.get(actor)!==p)return
   set(p,'unconfirmed');update()
  },5500))
  update()
  try{
   const message={type:cancel?'withdraw':'proposal',id:p.id,actor,stamp,round:p.round,reset:p.reset}
   if(!cancel)message.proposal=proposal
   await remote(message)
  }catch(e){
   if(sent.get(actor)===p){set(p,'unconfirmed','发送失败');update()}
   throw Error('提案发送失败，请重试')
  }
 }
 async function receive({data:d,connectionId},version){
  if(!d||!connectionId||typeof d.id!=='string'||d.id.length>80||typeof d.actor!=='string')return
  if(!peers.some(p=>p.connectionId===connectionId))await connect()
  if(version!==generation)return
  const from=peers.find(p=>p.connectionId===connectionId)
  const {host,stamp,blocked,valid,state,connection}=context()
  if(!host){
   const p=sent.get(d.actor)
   if(from?.role!=='GM'||d.type!=='receipt'||d.to!==connection||!p||p.id!==d.id)return
   if(!['pending','withdrawn','accepted','returned','locked','expired'].includes(d.status))return
   if(['done','expired'].includes(p.status)||p.status==='locked'&&['pending','accepted'].includes(d.status))return
   if(d.change&&['accepted','locked'].includes(d.status)){
    const {target,kind,move,motif}=d.change
    if(valid({actor:p.actor,target,kind,move,motif}))Object.assign(p,{target,kind,move,motif})
   }
   set(p,d.status,typeof d.reason==='string'?d.reason.slice(0,96):'')
   update();note(tools.receipt(p))
   return
  }
  if(!['proposal','withdraw'].includes(d.type))return
  const p={id:d.id,actor:d.actor,sender:connectionId,user:from?.id,round:d.round,reset:d.reset}
  if(!from||from.role!=='PLAYER')return ack(p,'returned','未识别到在线玩家，请重试')
  if(blocked||d.round!==tools.next(state)||d.reset!==(state.resetId||''))return ack(p,'expired','本轮已结束')
  const old=inbox.find(x=>x.user===p.user&&x.actor===p.actor)
  if(d.type==='withdraw'){
   if(old?.id===p.id){remove(old,'withdrawn');update()}
   else ack(p,accepted.get(p.actor)?.id===p.id?'accepted':'returned','提案已处理，请核对编排')
   return
  }
  if(!stamp||d.stamp!==stamp)return ack(p,'returned','编队已更新，请重选')
  if(!valid(d.proposal)||d.proposal.actor!==p.actor)return ack(p,'returned','无效行动')
  const {move,kind,target,motif}=d.proposal
  Object.assign(p,{move:kind==='防御'?'防御':move,kind,target,motif})
  const error=issue(p)
  if(error)return ack(p,'returned',error)
  if(old)remove(old,'returned','已替换为新的提案')
  inbox.push(p);ack(p,'pending');update()
 }
 if(obr)obr.broadcast.onMessage(channel,event=>{
  const version=generation
  serial=serial.then(()=>{if(version===generation)return receive(event,version)}).catch(()=>note('无法处理行动消息，请重新提交'))
 })
 return {inbox,sent,remove,issue,name,roster,connect,send,sync,reset,clear,changed,afterPublish,closeRound}
}

function squad(obr,buildLabel,curve,legacy,buildImage,buildEffect){
 const params=new URLSearchParams(location.search),arena=!obr&&params.has('arena')&&!params.has('learn')
 const offline=!obr,passengerDemo=offline&&params.has('player'),root=document.createElement('article'),key=arena?'cn.westmarch/arena':'cn.westmarch/formation2',marker=key+'/result',tag=key+'/arrows'
 const learning=offline&&!passengerDemo&&new URLSearchParams(location.search).has('learn')
 root.classList.toggle('learning',learning)
 root.id='squad'
 root.classList.add('wj-popover')
 root.innerHTML=`<div class="bar roomHeader wj-head wj-double-rule"><div class="roomIdentity"><b class="wj-title">外境调度台</b><span class="wj-meta" id="network"></span></div><div class="wj-inline-tools"></div><button id="readClashes" hidden>交锋图</button><button id="mine">我的能力</button><button id="recap">战报</button><button id="backPair">双人模式</button></div>
 <div class="bar wj-compact-bar" role="group" aria-label="同步与快捷操作"><label title="实时共享"><input id="live" class="wj-check" type="checkbox" aria-label="实时共享">同步</label><button id="lines" title="隐藏地图箭头" aria-label="地图箭头" aria-pressed="true">箭头</button><div class="wj-quick"></div></div>
 <div class="bar wj-room-status"><div id="admin"><button id="assign">棋子编队</button><button id="saveTeam" class="wj-micro-btn">发布编队</button><button id="removeMarks">清除结果</button><button id="settle" class="primary">拼点并标记</button></div><span id="activity" role="status" tabindex="0"></span><button id="practice">试掷</button></div>
 <div class="columns"><section><h3 class="wj-faction-rail wj-double-rule">甲方 <span class="wj-meta wj-faction-count"></span></h3><div class="camp" id="camp0"></div></section><section><h3 class="wj-faction-rail wj-double-rule">乙方 <span class="wj-meta wj-faction-count"></span></h3><div class="camp" id="camp1"></div></section></div>
 <div class="bar" id="match"></div><div class="felt"><canvas width="1800" height="460"></canvas></div>
 <dialog id="sheet"><form method="dialog"><button style="float:right">关闭</button></form><h2></h2><div id="sheetBody"></div></dialog>`
 document.body.prepend(root)
 let state={units:[],log:[],round:0},items=[],host=offline,chosen='',playing=false,epoch=0,seq=0,saved='',timer,preview=true,focus=[],unsub,uid='',sending=Promise.resolve()
 const ctx=root.querySelector('canvas').getContext('2d'),note=s=>{$('activity').textContent=s;$('activity').title=s}
 const token=id=>items.find(x=>x.id===id),unit=id=>state.units.find(u=>u.id===id)
 const title=id=>{let it=token(id);return (unit(id)?.alias||it?.text?.plainText||it?.name||'棋子').slice(0,18)}
 const act=(text,fn)=>{let b=document.createElement('button');b.textContent=text;b.onclick=fn;return b}
 const stage=arena?practiceMap({root,token,title,select:mapSelect,refresh:render,enabled:()=>preview,
   read:()=>({field:tactical,state,inspection:inspected,blocked:playing||remote})})
   :offline?rehearsalStage(token,()=>preview):mapStage(obr,token,ids=>preview&&!hasMapLink(ids),note)
 const mapArrows=offline?null:formationArrows(obr,curve,tag,error=>note('地图交锋箭头暂未更新 · '+error.message))
 let openGraph=null,aimIds=[],temporaryLink=null

 let inspected='',trials=[],hideWeather=false,aimKey='',aimActive=false
 let show=null
 const fronts=obr&&buildEffect?localClimate(obr,buildEffect,note):null
 const playheads=new Map()
 let rehearsalTimer,rehearsal=null,cueRetry=null,cuePreview=null,cuePlan,cueIndex=0,cueVersion=0,cueLast="",cueHistory=[]
 function previewFor(label,duration,message){
  const id=epoch
  clearTimeout(rehearsalTimer)
  cuePreview=label
  rehearsalTimer=setTimeout(()=>{
   if(id!==epoch)return
   climate();boothMessage=message;inspect()
  },duration)
 }
 function climate(){
 rehearsal=null;cuePreview=null
 clearTimeout(rehearsalTimer)
 let visual=show?{layers:show.layers||villagePresets[show.preset]||[0,0,0,0],speed:1,show}:null
 const front=skyConfig(show?.front)
 fronts?.set(hideWeather||root.hidden?null:front)
 if(visual&&front&&(front.screen||!fronts))visual.front=front
 const intro=show&&(show.actor||show.caption||show.effect)&&(show.persist||Date.now()-show.start<(show.span||7500))
 const animated=visual?.front||visual?.layers.some(n=>n>0)
 stage.climate(hideWeather||root.hidden||!animated&&!intro?null:visual)
 if(intro&&!animated&&!show.persist)rehearsalTimer=setTimeout(climate,Math.max(50,show.start+(show.span||7500)+10-Date.now()))
 }
 function hintArrow(from,to='',explicit){
 if(playing||remote||trials.length&&!explicit?.range)return

 let match=explicit?.range?null:currentLinks().find(p=>p.a.id===from&&p.b.id===to||p.b.id===from&&p.a.id===to)
 if(!match&&!to)match=currentLinks().find(p=>p.a.id===from&&p.dir!=='b'||p.b.id===from&&p.dir!=='a')||currentLinks().find(p=>p.a.id===from||p.b.id===from)
 let ids=match?[match.a.id,match.b.id]:[from,to]
 if(to&&!match&&unit(from)&&unit(to)&&tactical.issue(unit(from),unit(to),explicit?.range?explicit:undefined))return endArrow()
 if(!preview||root.hidden||!ids.every(token)||ids[0]===ids[1]){
 endArrow();return
 }
 const draft=!host&&exchange.sent.get(from)
 const waiting=!!draft&&draft.target===to&&turns.open(draft)
 let dir=match?.dir||(unit(to)?.target===from?'both':unit(from)?.side?'b':'a')
 if(!match&&unit(from)?.side)ids.reverse()
 markFocus(ids);if(offline&&!arena)return
 let sig=JSON.stringify([ids,dir,waiting]);if(aimActive&&sig===aimKey)return;aimKey=sig;aimActive=true
 aimIds=ids;syncClashMap()
 stage.play({preview:true,ids,dir,waiting,start:Date.now()})
 
 }
 function markFocus(ids){root.querySelectorAll('.unit').forEach(row=>row.classList.toggle('previewed',ids.includes(row.dataset.id)))}
 function endArrow(close=true){markFocus([]);if(aimActive){stage.stop(close);aimIds=[];temporaryLink=null;syncClashMap()}aimActive=false}
 const dock=splitView(obr,root,personal,command)
// Local decisions and room proposals. Only the GM commits them to scene metadata.
 const dispatch=document.createElement('section')
 dispatch.className='dispatch'
 dispatch.innerHTML=`<div class="bar"><button id="declare">声明行动</button><button id="order">行程</button><button id="inbox">提案</button><button id="undoRound">回退</button><button id="bells">音效关</button><button id="scenery">场景</button><button id="hold">组后暂停</button><button id="release" hidden>原骰继续</button><button id="skipFilm">快进本组</button></div><div class="tickets"></div>`
 root.querySelector('.columns').before(dispatch)
 let undo=null,hold=false,resume=null,fast=false,remote=false,sounds=[],currentStep=0,totalSteps=0
 let playerId='',connection='',reviewing=null
 const turns=roundTools()
 const channel='cn.westmarch/intent3',motifs=['素描','雷霆','余音','烛火','墨迹','蝶翼'],kinds=['交锋','拦截','援护','保护','仪轨','场景','防御'],themes=['常夜','婚礼','聚巢','余烬']
 const ticketBar=dispatch.querySelector('.tickets')
 const exchange=actionExchange({obr,tools:turns,channel,note,context:()=>({
  state,host,user:playerId,connection,stamp:saved,token,valid:validProposal,blocked:playing||remote||resetBusy,
  check:(a,b,name)=>tactical.issue(a,b,tactical.r.option(a,name))
 }),update:()=>{
  render()
  if(!host&&!orders.aiming()&&!remote&&!playing){
   const p=exchange.sent.get(own()?.id)
   if(p&&turns.open(p)&&p.target&&['交锋','拦截'].includes(p.kind))hintArrow(p.actor,p.target,tactical.r.option(unit(p.actor),p.move))
   else if(p&&['withdrawn','returned','expired'].includes(p.status))endArrow()
  }
 }})
 const proposals=exchange.inbox
 const controls=u=>!!u&&(host||offline||!!playerId&&turns.controller(u,state)===playerId)
 const controlled=()=>state.units.filter(u=>token(u.id)&&controls(u))
 function turnSummary(){
  return turns.summary(state,state.units.filter(u=>token(u.id)),u=>tactical.problem([u],state.units),proposals)
 }
 function playerStatus(u){
  const p=exchange.sent.get(u.id)
  return p?[turns.receipt(p),p.move||p.kind,p.target?'→ '+title(p.target):''].filter(Boolean).join('　'):''
 }
 function field(area,label,options,value){
 let row=document.createElement('label'),sel=document.createElement('select')
 row.className='formLine';row.append(label,sel);area.append(row)
 for(let item of options){let [key,name]=Array.isArray(item)?item:[item,item];sel.add(new Option(name,key))}
 if([...sel.options].some(o=>o.value===value))sel.value=value
 return sel
 }
 function optionList(list){return list.map(u=>[u.id,title(u.id)+' · '+u.id.slice(-4)])}
 function pairKey(p){return JSON.stringify(p.extra?[p.a.id,p.b.id,p.extra.id]:[p.a.id,p.b.id])}
 function actionLabel(p,i){
  if(p.result)return p.result.arts?.[i]?.label||((i?'a':'b')===p.dir?'应对':'交锋')
  if((i?'a':'b')===p.dir)return '应对'
  const action=p.extra||(i?p.b:p.a)
  return (action.move||action.kind||'交锋').slice(0,22)
 }
 function actionText(p){return [0,1].map(i=>title((i?p.b:p.a).id)+'〈'+actionLabel(p,i)+'〉').join(p.dir==='both'?' ↔ ':p.dir==='b'?' ← ':' → ')}
 function appendMove(u,target,move,kind='交锋',motif='素描'){
  u.extra??=[]
  u.extra.push({id:crypto.randomUUID(),target,move,kind,motif})
 }
 function ordered(){
 let rank=p=>state.order?.indexOf(pairKey(p))??-1
 return pairs().sort((a,b)=>(rank(a)<0?Infinity:rank(a))-(rank(b)<0?Infinity:rank(b)))
 }
 function describe(u){
 return [u?.kind,u?.move,u?.motif&&u.motif!=='素描'?u.motif:'',u?.object?'→ '+title(u.object):''].filter(Boolean).join(' · ')
 }
 function intentOf(u){
 let threats=state.units.filter(v=>(v.target===u.id||v.extra?.some(a=>a.target===u.id))&&token(v.id)).map(v=>title(v.id))
 return [describe(u),...(u.extra||[]).map(a=>'追加 · '+(a.move||a.kind)+' → '+title(a.target)),threats.length?'指向此人　'+threats.join('、'):''].filter(Boolean).join('\n')
 }
 function castArt(ids,p){
 return {theme:['','聚巢','月夜','干花'][styleIndex()]||state.theme||themes[0],arts:ids.map(id=>{
 let u=unit(id)
 if(p?.extra){
  if((p.dir==='a'?p.a:p.b).id!==id)return {label:'应对',kind:'应对',motif:'素描'}
  u=p.extra
 }
 if(!u?.target||!ids.includes(u.target))return {label:'应对',kind:'应对',motif:'素描'};return {label:(u?.move||u?.kind||'交锋').slice(0,22),motif:(show?.lead===id&&show.signature)||u?.motif||'素描',kind:u?.kind||'交锋'}
 })}
 }
 function updateBoard(){
 tactical.paint()
 drawGuide()
 paintProgress()
 let busy=playing||remote
 for(let id of ['inbox','undoRound'])$(id).hidden=!host
 $('inbox').textContent='提案 '+proposals.length
 $('undoRound').disabled=!undo||busy
 for(let id of ['inbox','declare','scenery'])$(id).disabled=busy
 $('declare').disabled=busy||!state.units.length
 $('hold').hidden=$('skipFilm').hidden=!playing
 $('hold').textContent=hold?'继续':'组后暂停'
 $('skipFilm').disabled=!!resume
 $('scenery').textContent=state.weather?'病村 · 舞台':state.theme||'场景';paintRole()
 ticketBar.replaceChildren()
 if(busy){
 ticketBar.textContent=(remote?'同步交锋':currentStep+' / '+totalSteps)+'　'+focus.map(title).join('　×　')+(resume?'　· 已暂停':'')
 return
 }
 let list=ordered()
 $('order').textContent='交锋图'
 list.forEach((p,i)=>{
 let text=String(i+1).padStart(2,'0')+'　'+actionText(p)
 let chip=act(text,()=>{inspected=p.dir==='b'?p.b.id:p.a.id;inspect();hintArrow(p.a.id,p.b.id,true)});chip.title=text;ticketBar.append(chip)
 })
 if(!list.length)ticketBar.textContent=mapAim?mapAim.target?'点「换目标」可改选，也可直接点另一名敌人':mapAim.range?'点地图上的敌人或浮窗里的名字':'点「确认防御」完成行动':offline&&!arena?'待发车　·　拖动头像指向对手，或声明行动':'待命　·　点棋子选招，再点目标'
 }
 function graphLinks(planned){
 if(planned.length)return planned
 return state.log.flatMap(result=>{
  const [a,b]=result.ids.map(unit)
  return a&&b&&token(a.id)&&token(b.id)?[{a,b,dir:result.dir,result}]:[]
 })
 }
 function currentLinks(){return graphLinks(openGraph?.active()&&openGraph.draft||ordered())}
 function matchesPair(p,ids){return ids.includes(p.a.id)&&ids.includes(p.b.id)}
 function hasMapLink(ids){return !root.hidden&&currentLinks().some(p=>matchesPair(p,ids))}
 if(mapArrows)new MutationObserver(syncClashMap).observe(document.documentElement,{attributes:true,attributeFilter:['data-wj-theme']})
 function mapEndpoint(id,it=token(id)){
  if(!it?.position)return null
  const diameter=Math.max(it.image?.width*Math.abs(it.scale?.x??1),it.image?.height*Math.abs(it.scale?.y??1))
  const cells=diameter/it.grid?.dpi
  return {...it.position,cells:Number.isFinite(cells)&&cells>0?cells:2/3}
 }
 function groupClashes(links){
  const unique=new Map()
  links.forEach((p,i)=>{
   const key=JSON.stringify([p.a.id,p.b.id]),prior=unique.get(key)
   if(!prior)unique.set(key,{...p,steps:[i+1]})
   else{
    prior.steps.push(i+1)
    if(prior.dir!==p.dir)prior.dir='both'
   }
  })
  return [...unique.values()]
 }
 let hoverUnit=''
 function syncClashMap(){
 if(!mapArrows)return
 if(!preview||root.hidden){mapArrows.set([]);return}
 const links=[...currentLinks()]
 if(temporaryLink&&!links.some(p=>matchesPair(p,aimIds)))links.push(temporaryLink)
 const hovered=hoverUnit&&!focus.length&&links.some(p=>[p.a.id,p.b.id].includes(hoverUnit))
 const black=document.documentElement.dataset.wjTheme==='black-chapter'
 mapArrows.set(groupClashes(links).map(p=>({
  a:mapEndpoint(p.a.id),b:mapEndpoint(p.b.id),dir:p.dir,settled:!!p.result,black,
  dim:!!hovered&&![p.a.id,p.b.id].includes(hoverUnit),
  active:matchesPair(p,focus.length?focus:aimIds)
 })))
 }
 function planOrder(){
 const edit=host&&!playing&&!remote
 const draft=edit?structuredClone(state.units):null,area=box(edit?'交锋图 · 指定目标与顺序':'交锋图')
 const info=document.createElement('p'),board=document.createElement('div'),footer=document.createElement('div'),sequence=document.createElement('div')
 let picked=null,extraMove='',adding=false,list=[],order=ordered().map(pairKey)
 const version=revision
 function chooseDraft(a){
 if(!edit||!host||playing||!a)return
 if(!picked||picked.side===a.side){extraMove='';picked=picked===a?null:a}
 else{
 if(adding){
  const err=tactical.issue(picked,a,tactical.r.option(picked,extraMove))
  if(err){info.textContent=err;return}
  appendMove(picked,a.id,extraMove);picked=null;adding=false;extraMove='';paint();return
 }
 if(picked.kind==='防御'){info.textContent='防御无需连线；请先更换行动。';return}
 if(picked.kind&&!['拦截','交锋'].includes(picked.kind))Object.assign(picked,{kind:'交锋',object:'',move:'',motif:'素描'})
 const err=tactical.issue(picked,a)
 if(err){info.textContent=err;return}
 picked.target=a.id;picked=null
 }
 paint()
 }
 function paint(){
 info.textContent=edit?(picked?'已选 '+title(picked.id)+'，点另一侧头像指定目标。':'先点行动者，再点对手。双向箭头表示双方互相指定。'):host?'查看当前交锋和顺序。':'查看主持人已共享的交锋。'
 if(adding)info.textContent='追加动作 · 选行动者和对手，可重复指定同一对手。'
 list=edit?pairs(draft).sort((a,b)=>{const rank=p=>order.includes(pairKey(p))?order.indexOf(pairKey(p)):Infinity;return rank(a)-rank(b)}):ordered()
 const shown=graphLinks(list)
 drawAssignments(board,draft||state.units,groupClashes(shown),picked?.id,photo,title,token,edit?chooseDraft:null)
 sequence.replaceChildren();footer.replaceChildren()
 if(picked&&adding){
  const menu=tactical.r.actions(picked).filter(m=>m.range)
  const pick=field(footer,'追加招式',menu.map(m=>[m.name,m.name+' · '+m.range]),extraMove)
  extraMove=pick.value;pick.onchange=()=>extraMove=pick.value
 }else  if(picked&&host){
 const actor=picked,menu=tactical.r.actions(actor)
 if(actor.move&&!menu.some(m=>m.name===actor.move))menu.push(tactical.spec(actor))
 const pick=field(footer,'先选行动',menu.map(m=>[m.name,m.name+' · '+(m.range?m.range:'自身')]),actor.move)
 pick.onchange=()=>{Object.assign(actor,{move:pick.value,kind:pick.value==='防御'?'防御':'交锋',object:'',target:''});paint()}
 if(actor.kind==='防御')info.textContent='已选防御，无需连线，直接应用编排。'
 }
 const heading=document.createElement('h3')
 heading.textContent=list.length?'待结算':shown.length?'最近一轮已结算':'尚未指定目标'
 sequence.append(heading)
 shown.forEach((p,i)=>{
 let line=document.createElement('div');line.className='formLine'
 let name=document.createElement('span')
 name.textContent=(i+1)+'　'+actionText(p)
 if(p.result)name.textContent+=' · '+(p.result.win<0?'平局':title(p.result.ids[p.result.win])+' 胜出')
 line.append(name)
 if(edit&&!p.result)for(let d of [-1,1]){
 let btn=act(d<0?'↑':'↓',()=>{[list[i],list[i+d]]=[list[i+d],list[i]];order=list.map(pairKey);paint()})
 btn.title=d<0?'提前':'延后';btn.disabled=!list[i+d];line.append(btn)
 }
 if(edit&&p.extra){
  line.append(act('删',()=>{
   const actor=p.dir==='a'?p.a:p.b
   actor.extra=actor.extra.filter(x=>x.id!==p.extra.id);paint()
  }))
 }
 sequence.append(line)
 if(edit&&!p.result){
  for(const [k,actor] of [p.a,p.b].entries()){
   if(p.dir===(k?'a':'b'))continue
   const field=document.createElement('input'),move=p.extra||actor
   field.type='text';field.maxLength=96;field.value=move.move||''
   field.placeholder=title(actor.id)+' · 动作名（默认'+(move.kind||'交锋')+'）'
   field.setAttribute('aria-label',field.placeholder);field.className='wj-action-name'
   field.oninput=()=>{move.move=field.value.trim();name.textContent=(i+1)+'　'+actionText(p)}
   sequence.append(field)
  }
 }
 })
 if(!edit)return
 const addMove=act(adding?'取消追加':'＋追加动作',()=>{adding=!adding;paint()})
 addMove.className='wj-add-move';addMove.setAttribute('aria-pressed',String(adding));footer.append(addMove)
 openGraph.draft=list
 syncClashMap()
 if(picked?.target)footer.append(act('撤销该目标',()=>{picked.target='';picked.move='';picked.kind='';picked=null;paint()}))
 let applyOrder=act($('live').checked?'应用并共享':'应用编排',()=>{
 if(!host||playing||version!==revision||draft.some(u=>!unit(u.id)||u.target&&!token(u.target))){info.textContent='编队已改变，请关闭后重开交锋图。';return}
 const error=tactical.problem(draft);if(error){info.textContent=error;return}
 for(let u of draft)Object.assign(unit(u.id),{extra:u.extra,target:u.target,kind:u.kind||'',move:u.move||'',object:u.object||'',motif:u.motif||''})
 state.order=list.map(pairKey);chosen='';$('sheet').close();changed()
 })
 applyOrder.className='primary';footer.append(applyOrder)
 }
 const mapToggle=act('',()=>toggleClashMap())
 mapToggle.className='graphMapToggle'
 mapToggle.hidden=offline
 function paintToggle(){mapToggle.textContent=preview?'隐藏地图箭头':'显示地图箭头';mapToggle.setAttribute('aria-pressed',String(preview))}
 openGraph={active:()=>board.isConnected&&$('sheet').open,paint,paintToggle,editable:edit}
 area.append(info,mapToggle,board,footer,sequence)
 if(edit)bindDrag(board,'button[data-id]','button[data-id]',(a,b)=>{
 let actor=draft.find(u=>u.id===a.dataset.id),to=draft.find(u=>u.id===b.dataset.id)
 if(actor&&to&&actor.side!==to.side){picked=actor;chooseDraft(to)}
 })
 paintToggle();paint()
 }
 function validProposal(p){
 if(p?.walk)return false
 if(p?.kind==='防御'&&p.target)return false
 return !!p&&!!unit(p.actor)&&!!token(p.actor)&&(!p.target||!!token(p.target))&&p.actor!==p.target&&kinds.includes(p.kind)&&motifs.includes(p.motif)&&typeof p.move==='string'&&p.move.length<=96&&typeof p.target==='string'&&typeof p.actor==='string'&&(!['交锋','拦截'].includes(p.kind)||(unit(p.target)&&unit(p.target).side!==unit(p.actor).side))
 }
 function accept(p,queued=null,batch=false,append=false){
 if(!host||playing||!validProposal(p)){note('行动已失效，请核对角色与目标');return}
 let u=unit(p.actor),duel=['交锋','拦截'].includes(p.kind)
 if(u.down)return note('倒地无法行动')
 if(duel){
 const issue=tactical.issue(u,unit(p.target),tactical.r.option(u,p.move))
 if(issue){note(issue);return}
 }
 if(p.kind==='防御')p.move='防御'
 if(append&&duel)appendMove(u,p.target,p.move,p.kind,p.motif)
 else Object.assign(u,{kind:p.kind,motif:p.motif,move:p.move,target:duel?p.target:'',object:duel?'':p.target})
 if(queued)exchange.remove(queued,'accepted','',p)
 inspected=p.actor;chosen=''
 if(batch)return true
 if(!queued||!proposals.length)$('sheet').close()
 changed()
 if(p.kind==='防御')note('防御 · 本轮受到的每次伤害 −1');else if(!duel)note('已记录声明 · 由主持人裁定，不自动掷骰')
 return true
 }
 function declare(actor,target,ability,editing=null){
 if(!host&&actor&&!controls(unit(actor)))return note('只能为获授权的角色提交行动')
 if(!controlled().length)return note('请主持人在「控制权」中分配棋子并发布')
 if(ability?.kind==='交锋'&&!target)return tactical.open(actor,ability.move)
 let area=box(host?'声明行动':'提交公开行动'),mine
 try{mine=localStorage.getItem(key+'/private/'+uid+'/@mine')}catch{}
 let who=field(area,'行动者',optionList(controlled()),actor||mine||inspected)
 if(editing)who.disabled=true
 let type=field(area,'性质',kinds),aim=field(area,'对象',[]),skill=field(area,'秘仪',[]),fx=field(area,'演出',motifs)
 let move=document.createElement('textarea');move.placeholder='临时行动 · 描述你想做什么';move.maxLength=96
 let info=document.createElement('p')
 function targets(pick){
 let opposed=['交锋','拦截'].includes(type.value)
 aim.replaceChildren()
 if(!opposed)aim.add(new Option('不指定对象',''))
 if(type.value==='防御'){info.textContent='本轮放弃攻击，受伤 −1';return}
 for(let [id,label] of optionList((opposed?state.units.filter(v=>v.side!==unit(who.value)?.side):items).filter(v=>v.id!==who.value&&token(v.id))))aim.add(new Option(label,id))
 if([...aim.options].some(o=>o.value===pick))aim.value=pick
 info.textContent=(opposed?'仅指定对方，顺序由主持人安排。':'记录行动和场景对象，效果由主持人裁定。')+(host?'':'提案会广播到房间，请勿填写秘密。')
 }
 function sync(){
 let u=unit(who.value);if(!u)return
 type.value=target?'交锋':u.kind||'交锋';fx.value=u.motif||'素描';targets(target||u.target||u.object)
 skill.replaceChildren(new Option('默认攻击 · 前排',''),new Option('远程攻击 · 全排','远程攻击'))
 for(let name of (u.skill||'').split('\n').map(s=>s.trim()).filter(Boolean))skill.add(new Option(name.slice(0,30),name.slice(0,96)))
 let draft=drafts.get(u.id)
 if(draft&&!target){type.value=draft.kind;fx.value=draft.motif;targets(draft.target);move.value=draft.move}
 else move.value=u.move||''
 }
 function remember(){drafts.set(who.value,{move:move.value,kind:type.value,motif:fx.value,target:aim.value});if(!host)paintRole()}
 who.onchange=()=>{target='';sync()};type.onchange=()=>{targets(aim.value);remember()};skill.onchange=()=>{move.value=skill.value;remember()}
 move.oninput=aim.onchange=fx.onchange=remember
 sync();if(ability){type.value=ability.kind;targets(target);move.value=ability.move;fx.value=ability.motif||fx.value;remember()}area.append(move,info,act(host?'确认行动':'提交给主持人',async()=>{
 let p={actor:who.value,target:aim.value,kind:type.value,motif:fx.value,move:move.value.trim()}
 if(['交锋','拦截'].includes(p.kind)&&unit(p.target)){
 let error=tactical.issue(unit(p.actor),unit(p.target),tactical.r.option(unit(p.actor),p.move))
 if(error){info.textContent=error;return}
 }
 if(!validProposal(p)){info.textContent='请重新选择行动者与有效目标';return}
 if(remote||playing){info.textContent='正在结算，请稍后再提交';return}
 if(host){
  if(editing&&(!proposals.includes(editing)||exchange.issue({...editing,...p}))){info.textContent='提案已变化，请重新查看';return}
  drafts.delete(p.actor)
  if(accept(p,editing)&&editing){$('sheet').close();if(proposals.length)openInbox()}
  return
 }
 try{await submitOrder(p)}catch(err){info.textContent=err.message}
 }))
 }
 function openInbox(){
  if(!host||playing)return
  const area=box('待确认 · 公开行动')
  reviewing=document.createElement('div');area.append(reviewing);refreshInbox()
 }
 function refreshInbox(){
  if(!reviewing?.isConnected||!$('sheet').open||!host)return
  const area=reviewing;area.replaceChildren()
  if(!proposals.length){area.textContent='暂无玩家提案';return}
  const good=proposals.filter(p=>!exchange.issue(p))
  const all=act('采纳全部有效提案（'+good.length+'）',()=>{
   let count=0
   for(const p of good)if(proposals.includes(p)&&!exchange.issue(p)&&accept(p,p,true))count++
   if(count)changed()
   if(!proposals.length)$('sheet').close()
   else refreshInbox()
  })
  all.disabled=!good.length||playing;area.append(all)
  for(const p of proposals){
   const line=document.createElement('p'),error=exchange.issue(p)
   line.textContent=exchange.name(p.user)+'　'+title(p.actor)+(p.target?' → '+title(p.target):'')+'　'+p.kind+' · '+p.move+(error?'　'+error:'')
   const acceptBtn=act('采纳',()=>{
    if(!proposals.includes(p)||exchange.issue(p)){refreshInbox();return}
    accept(p,p);refreshInbox()
   })
   const see=act('地图预览',()=>{inspected=p.actor;inspect();hintArrow(p.actor,p.target,tactical.r.option(unit(p.actor),p.move))})
   see.disabled=!!error||!p.target||!['交锋','拦截'].includes(p.kind)
   acceptBtn.disabled=!!error||playing
   const edit=act('修改',()=>declare(p.actor,p.target,p,p))
   edit.disabled=!token(p.actor)||!unit(p.actor)||issueControl(p)
   if(['交锋','拦截'].includes(p.kind)&&unit(p.actor)?.target){
    const extra=act('追加',()=>{
     if(!proposals.includes(p)||exchange.issue(p)){refreshInbox();return}
     accept(p,p,false,true);refreshInbox()
    })
    extra.disabled=acceptBtn.disabled;line.append(extra)
   }
   line.append(see,acceptBtn,edit,act('退回',()=>{exchange.remove(p,'returned',exchange.issue(p)||'主持人请你重新选择');render()}))
   area.append(line)
  }
 }
 function issueControl(p){return turns.controller(unit(p.actor),state)!==p.user}
 $('inbox').onclick=openInbox
 const progress=document.createElement('div')
 progress.className='bar roundProgress'
 dispatch.before(progress)
 const countText=document.createElement('span')
 const checkTurn=act('核对本轮',()=>preflight(false))
 const pilots=act('控制权',()=>assignPilots())
 progress.append(countText,checkTurn,pilots)
 function paintProgress(){
  progress.hidden=!host||learning
  if(progress.hidden)return
  const info=turnSummary()
  const pending=allResults().filter(l=>turns.pending(l)>=0).length
  const invalid=info.invalid.length+proposals.filter(p=>exchange.issue(p)).length
  const counts=[['玩家',info.players],['主持',info.gm],['提案',proposals.length],['无效',invalid],['待裁定',pending]]
  countText.replaceChildren(...counts.filter(([,value])=>value||!simple).map(([label,value])=>{
   const tag=document.createElement('span');tag.textContent=label+' '+value
   if(typeof value==='number'&&value)tag.className='attention'
   return tag
  }))
  checkTurn.disabled=pilots.disabled=playing||resetBusy
  pilots.hidden=offline
 }
 async function assignPilots(){
  if(!host||playing||offline)return
  const version=epoch
  await exchange.connect()
  if(version!==epoch||!host||playing)return
  const area=box('分配控制权 · 第 '+turns.next(state)+' 轮'),rows=[]
  area.append('同一玩家可以控制多枚棋子。临时授权在本轮优先生效，下一轮恢复常驻控制。')
  const players=exchange.roster()
  if(!players.length)area.append('　尚无在线玩家，请在玩家进房后重新打开。')
  for(const u of state.units.filter(u=>token(u.id))){
   const current=u.delegate?.round===turns.next(state)?u.delegate.id:''
   const ids=new Set([...players.map(p=>p.id),u.pilot,current].filter(Boolean))
   const choices=[...ids].map(id=>[id,exchange.name(id)])
   const row=document.createElement('div');row.className='bar';area.append(row)
   const pilot=field(row,title(u.id),[['','主持人'],...choices],u.pilot)
   const delegate=field(row,'仅本轮',[['','沿用常驻'],...choices],current)
   rows.push({u,pilot,delegate})
  }
  area.append(act('应用并发布编队',async()=>{
   if(!host||playing||version!==epoch||rows.some(r=>!state.units.includes(r.u)))return
   const before=structuredClone(state.units),wasDirty=dirty
   for(const {u,pilot,delegate} of rows){
    if(pilot.value)u.pilot=pilot.value;else delete u.pilot
    if(delegate.value)u.delegate={id:delegate.value,round:turns.next(state)}
    else delete u.delegate
   }
   try{
    await publish()
    if(version!==epoch)return
    for(const p of proposals.slice())if(issueControl(p))exchange.remove(p,'returned','控制权已变更')
    exchange.changed();$('sheet').close();render();note('控制权和编队已发布')
   }catch(e){if(version===epoch){state.units=before;dirty=wasDirty;$('sheet').close();render();note(e.message)}}
  }))
 }
 function preflight(start){
  if(!host||playing)return
  const area=box('本轮核对'),info=turnSummary()
  const line=t=>{const el=document.createElement('p');el.textContent=t;area.append(el)}
  line('玩家就绪 '+info.players+'　主持就绪 '+info.gm+'　待处理提案 '+proposals.length)
  if(info.idle.length)line('待命　'+info.idle.map(r=>title(r.id)).join('、'))
  for(const r of info.invalid)line(r.error)
  for(const p of proposals)line('提案　'+title(p.actor)+' · '+p.move+'　'+exchange.issue(p))
  for(const l of allResults())if(turns.pending(l)>=0)line('待裁定　第 '+(l.round??state.round)+' 轮 · '+resultNames(l)[turns.pending(l)]+' · 预计受伤 '+l.estimate[turns.pending(l)].damage)
  if(proposals.length)area.append(act('处理提案',openInbox))
  if(info.invalid.length)area.append(act('修正指令',()=>tactical.open(info.invalid[0].id)))
  if(proposals.length)line('继续结算会将尚未采纳的提案标为过期，待裁定伤害保留。')
  if(ordered().length&&!info.invalid.length)area.append(act(proposals.length?'跳过提案并结算':'开始结算',()=>{$('sheet').close();play(true,true)}))
  else if(!info.invalid.length&&!ordered().length&&state.units.length)area.append(act(proposals.length?'跳过提案并结束本轮':'结束本轮（无交锋）',finishQuietRound))
 }
 $('order').onclick=$('readClashes').onclick=planOrder
 $('declare').onclick=()=>declare()
 $('hold').onclick=()=>{if(boothBusy&&resume)return;hold=!hold;if(!hold)resume?.();updateBoard();paintLayers()}
 $('release').onclick=()=>{if(proceed){Object.assign(review,review.initial);proceed();inspect()}}
 $('skipFilm').onclick=()=>fast=true
 $('scenery').onclick=()=>{
 let area=box('场景 · 演出与标记');area.append('这里设置下次开战的初始氛围。战斗中请使用右栏舞台布景。')
 villageDesk(area,host,state.weather,v=>{
 revision++;dirty=true;state.weather=v;hideWeather=false;climate();$('sheet').close();updateBoard()
 if($('live').checked)publish().catch(e=>note(e.message))
 else note((v?'已备好开战氛围':'已取消开战氛围')+' · 发布编队后同步')
 },()=>{hideWeather=!hideWeather;climate();$('sheet').close();note(hideWeather?'已隐藏本机动效':'已恢复本机动效')})
 let theme=field(area,'交锋氛围',themes,state.theme)
 theme.disabled=!host
 let tip=document.createElement('p');tip.textContent='氛围只影响交锋演出。可把公开说明附着到一枚可见棋子或场景物件。';area.append(tip)
 if(!host)return
 area.append(act('应用氛围',()=>{revision++;dirty=true;state.theme=theme.value;$('sheet').close();render();if($('live').checked)publish().catch(e=>note(e.message))}))
 if(offline)return
 let pick=field(area,'物件',optionList(items),inspected),memo=document.createElement('textarea')
 memo.placeholder='公开标记 · 留空移除此物件上的外境标记';memo.maxLength=80
 let edge=field(area,'范围边缘',[['','仅说明，不画范围'],...optionList(items)],'')
 let explain=document.createElement('p');explain.textContent='选另一枚可见物件标示半径。圆心跟随物件，半径取写入时的距离。';area.append(explain)
 area.append(memo,act('写入地图',async()=>{
 let it=token(pick.value),k=key+'/scene-note'
 if(!it)return
 try{
 let prev=(await obr.scene.items.getItems()).filter(v=>v.metadata?.[k]===it.id&&['CURVE','LABEL'].includes(v.type))
 let add=[]
 if(memo.value.trim())add.push(buildLabel().plainText(memo.value.trim()).attachedTo(it.id).position({x:it.position.x,y:it.position.y+124}).fontSize(18).fillColor('#ffdfa2').backgroundColor('#151217').backgroundOpacity(.92).metadata({[k]:it.id}).build())
 if(add.length&&edge.value){
 let end=token(edge.value)
 if(!end||end.id===it.id){tip.textContent='请指定另一枚物件作为范围边缘';return}
 let radius=Math.hypot(it.position.x-end.position.x,it.position.y-end.position.y)
 if(!radius||!Number.isFinite(radius)){tip.textContent='圆心和边缘不能重合';return}
 const points=Array.from({length:64},(_,j)=>({x:radius*Math.cos(j*Math.PI/32),y:radius*Math.sin(j*Math.PI/32)}))
 add.push(curve().name('外境 · 场景范围').layer('DRAWING').position(it.position).attachedTo(it.id).locked(true).points(points).closed(true).tension(0).strokeColor('#e6ba71').strokeWidth(3).fillColor('#e6ba71').fillOpacity(.09).metadata({[k]:it.id}).build())
 }
 if(add.length)await obr.scene.items.addItems(add)
 if(prev.length)await obr.scene.items.deleteItems(prev.map(v=>v.id))
 $('sheet').close();note('场景标记已更新')
 }catch(e){tip.textContent=e.message}
 }))
 }
 $('undoRound').onclick=()=>{
 let area=box('恢复上一轮前的编排')
 area.append('这会替换当前编排与公开战报。',act('确认恢复',async()=>{
 if(!host||!undo||playing)return
 let previous=state;state=structuredClone(undo);climate();$('sheet').close()
 let published=false;try{await clearPractice();await publish();published=true;stage.announce?.();undo=null;dock.roll(null);note('已恢复上一轮前的编排')}catch(e){if(!published){state=previous;climate()}note('回退未完成 · '+(e.message||e))}
 render()
 }))
 }
 $('bells').onclick=()=>{
 try{audio??=new AudioContext();audio.resume();muted=!muted;$('bells').textContent=muted?'音效关':'音效开';sound(false)}catch{note('音效不可用')}
 }
 function cue(start){
 sounds.forEach(clearTimeout);sounds=[]
 if(muted)return
 for(let ms of [185,385,660,1130,1430,1515]){
 let delay=ms+start-Date.now();if(delay<0)continue
 sounds.push(setTimeout(()=>{if(!fast)sound(ms===1430||ms===385)},delay))
 }
 }


 const roles=document.createElement('section')
 roles.className='roleDesk'
 roles.innerHTML='<div class="musicBar"><button id="openScore">留声机</button><span data-song></span><button id="localWeather">隐藏舞台</button><button id="directorDesk">导演台</button><button id="workbench">面板设置</button></div><div class="gmCue"><b>场记</b><button id="gmMemo">私密提词</button><span id="roundTag"></span><span id="pendingTag"></span></div><div class="myTicket"><b></b><p></p><button id="pickSelf">选择角色</button><button id="myTurn">我的行动</button><button id="aimAt">对选中单位行动</button></div>'
 root.querySelector('.columns').before(roles)
 const withdraw=act('撤回提案',async()=>{
  try{const p=exchange.sent.get(own()?.id);if(p)await exchange.send(p,true)}catch(e){note(e.message)}
 })
 const revise=act('修改提案',()=>{
  const p=exchange.sent.get(own()?.id)
  if(p)declare(p.actor,p.target,p)
 })
 roles.querySelector('.myTicket').append(revise,withdraw)
 const music=conductor({obr,inBattle:()=>!!show,host:()=>host,box,act,root,owner:()=>uid})
 let boothReply="",boothBusy=false,boothMessage='',armed=false,review=null,proceed=null
 function library(){
 let prefix=uid,external=[],slots=Object.keys(villagePresets).map((preset,i)=>({name:preset,preset,slot:[0,1,2,2,3][i],bed:[1,2,3,1,3][i],caption:'',actor:'',memo:''}))
 try{
 let data=JSON.parse(localStorage.getItem('wm:cue-sheet/'+prefix)||'[]')
 if(Array.isArray(data)&&data.length)slots=data
 external=JSON.parse(localStorage.getItem('wm:music-library/'+prefix)||'[]').filter(x=>typeof x.url==='string'&&x.url.startsWith('https://')&&typeof x.title==='string')
 }catch{}
 return {slots,external}
 }
 // Local production notes are deliberately separate from the public formation.
 const toolsBar=document.createElement('div')
 toolsBar.className='toolsBar';roles.after(toolsBar)
 const quickBar=root.querySelector('.wj-quick')
 let sessionBook={},scope=''
 const clues=privateClues({obr,host:()=>host,uid:()=>uid,scope:()=>scope,work,act,note})
 let confirmCue=-1,autoQueue=null
 function stopGroup(){
  if(!autoQueue)return
  clearTimeout(autoQueue.timer);autoQueue=null
 }
 function resetTransport(){
  stopGroup();confirmCue=-1
 }
 function validTransport(){
  return host&&!root.hidden&&workspace==='live'&&!playing&&!resetBusy&&!placing&&!review&&!reel&&!cuePreview&&!$('sheet').open
 }
 function queueNext(plan,index){
  const s=plan.steps[index],next=plan.steps[index+1]
  if(!s.group||s.hold||!next||next.group!==s.group||next.flagged||next.clue&&!next.hold||next.profile)return
  const delay=durationOf(s),stamp=epoch,version=cueVersion,showId=show?.id
  const q=autoQueue={until:Date.now()+delay}
  q.timer=setTimeout(()=>{
   if(autoQueue!==q)return
   autoQueue=null
   if(stamp!==epoch||version!==cueVersion||!validTransport()||boothBusy||plan!==selectedEncounter()||showId!==show?.id){
    boothMessage='连播已停 · 请核对待播步骤';inspect();return
   }
   command({op:'playGroup',encounter:plan.id,cueVersion:version,step:String(index+1),request:crypto.randomUUID()})
  },delay)
 }
 function durationOf(s){
  return (s.seconds||Math.max(3,Math.ceil(s.caption.length/5)+1))*1000
 }
 function playDetails(plan,current){
  const context=storyContext(sessionBook,plan)
  const waiting=!!show?.persist
  return {waiting,request:waiting?show.caption:'',mode:plan.route?.mode,blocked:context.label(plan),
   caption:current?.caption,confirming:confirmCue===cueVersion,clue:current?.clue?.title,group:current?.group,seconds:current?.seconds,
   autoUntil:autoQueue?.until,willHold:current?.hold,hasChoices:!!(plan.route?.options?.length||context.fields.size)}
 }
 function openChoices(){
  const plan=selectedEncounter(),prior=sessionBook,stamp=epoch
  if(!plan)return
  storyChoices({work,field,book:prior,plan,transitionSummary,activeBatches:activeCasts(),apply:async(id,facts,target,hide)=>{
   const check=()=>{
    if(stamp!==epoch||!host||prior!==sessionBook||!$('sheet').open||playing||reel||boothBusy||placing)throw Error('场景或状态已变化，请重新打开')
   }
   check()
   if(target&&show?.persist)throw Error('请先在右栏结束等待，或只保存记录')
   resetTransport()
   if(target&&hide&&target!==plan){await concealCasts(plan.id);check()}
   const scriptBooks=prior.scriptBooks.map(s=>s.id===id?{...s,facts}:s)
   persistBook({...prior,scriptBooks,encounterId:target?.id||plan.id})
   boothMessage=target?'已选定 · '+target.name+' · 尚未播出':'已更新本剧记录'
   logPerformance('剧情记录',target?.name||plan.name)
   $('sheet').close();inspect();savePlayhead();return boothMessage
  }})
 }
 function loadBook(){
 padOpen=padKeys=false;workspace="live";historyFilter='all';historyPick=null;historyQuery='';layerStamp=null
 scope='wm:campaign/'+uid
 try{sessionBook=JSON.parse(localStorage.getItem(scope)||'{}')||{}}catch{sessionBook={}}
 if(sessionBook.pauseRule){
  sessionBook.pauseRules={...sessionBook.pauseRules,[pauseKey()]:sessionBook.pauseRule}
  delete sessionBook.pauseRule
 }
 }
 function persistBook(next){
 if(!uid)throw Error('请等待身份就绪')
 localStorage.setItem(scope,JSON.stringify(next));sessionBook=next;paintStudio()
 }
 function control(parent,text,value='',max=48,lines=false){
 let label=document.createElement('label'),el=document.createElement(lines?'textarea':'input')
 label.className='formLine';el.value=value;el.maxLength=max;label.append(text,el);parent.append(label);return el
 }
 function work(title){
 const area=box(title);area.classList.add('stationForm')
 let status=document.createElement('p');status.className='boothNotice';status.setAttribute('role','status');area.before(status)
 const stamp=epoch
 function button(label,run){
 const b=act(label,async()=>{
 if(stamp!==epoch||b.disabled)return
 b.disabled=true
 try{status.textContent=await run()||''}catch(err){status.textContent=err.message}finally{b.disabled=false}
 })
 return b
 }
 return {area,button,status}
 }
 function historyFor(id){return (sessionBook.history||[]).filter(r=>r.id===id)}
 function keepHit(l,k){
 const id=l.ids[k],hit=l.hits[k],ref=l.record||recordKey(l,state.log.indexOf(l))
 let entry={id,ref,round:l.round??state.round,opponent:resultNames(l)[1-k],name:resultNames(l)[k],time:Date.now(),...hit}
 persistBook({...sessionBook,history:[entry,...(sessionBook.history||[]).filter(x=>x.ref!==ref||x.id!==id)]})
 }
 function phaseDesk(id){
 const {area,button,status}=work('怪物档案 · 阶段与伤害')
 const choose=field(area,'单位',optionList(state.units.filter(u=>token(u.id))),id||inspected)
 choose.onchange=()=>phaseDesk(choose.value)
 let u=unit(choose.value)
 if(!u){area.append('先将棋子编入队伍');return}
 const list=(sessionBook.profiles||[]).filter(x=>x.id===u.id)
 const select=field(area,'阶段档案',[['','从当前状态新建'],...list.map(p=>[p.key,p.phase])])
 const alias=control(area,'公开名称',u.alias||'',24),phase=control(area,'阶段',u.phase||'',22),condition=control(area,'状态',u.condition||'',56)
 const mod=control(area,'拼点加值',u.mod),skill=control(area,'公开能力',u.skill||'',360,true),fx=control(area,'公开效果',u.fx||'',160)
 const face=field(area,'头像来源',[['','原头像'],...optionList(items)],u.face),size=field(area,'头像尺寸',['小','标准','大'],u.size||'标准')
 const cue=field(area,'联动开演',[['','不联动'],...library().slots.map((s,i)=>[String(i),s.name])])
 const history=document.createElement('section')
 function fill(p){
 for(let [key,input] of Object.entries({alias,phase,condition,mod,skill,fx,face,size,cue}))input.value=p[key]??(key==='size'?'标准':'')
 }
 select.onchange=()=>fill(list.find(p=>p.key===select.value)||u)
 function collect(){
 if(!phase.value.trim()||!mod.value.trim()||!Number.isInteger(+mod.value)||Math.abs(+mod.value)>99)throw Error('请填写阶段与有效整数加值')
 return {id:u.id,key:select.value||crypto.randomUUID(),phase:phase.value.trim(),alias:alias.value.trim(),condition:condition.value,mod:+mod.value,skill:skill.value,fx:fx.value,face:face.value,size:size.value,cue:cue.value}
 }
 area.append(button('保存阶段到本机',()=>{
 let p=collect()
 persistBook({...sessionBook,profiles:[...(sessionBook.profiles||[]).filter(x=>x.key!==p.key),p]})
 if(!select.value){list.push(p);select.add(new Option(p.phase,p.key))}
 else{Object.assign(list.find(x=>x.key===p.key),p);select.selectedOptions[0].textContent=p.phase}
 select.value=p.key;return '已保存，可在快捷栏绑定'
 }))
 if(workspace==='live')area.append(button('切换并公开',async()=>{await applyPhase(collect());$('sheet').close()}))
 history.append('受伤履历 · 本机')
 for(let r of historyFor(u.id)){let p=document.createElement('p');p.textContent=new Date(r.time).toLocaleDateString()+'　轮 '+r.round+' 对 '+r.opponent+'　'+outcomeText(r);history.append(p)}
 area.append(history)
 }
 async function applyPhase(p){
 if(!host||!p||!token(p.id)||!unit(p.id))throw Error('请检查阶段绑定与棋子')
 if(blockRuling())throw Error(blockRuling())
 let u=unit(p.id),old={...u},version=epoch
 if(show?.persist&&p.cue!==''&&p.cue!=null)throw Error('请先结束等待')
 if(!show&&p.cue!==''&&p.cue!=null)throw Error('阶段带有演出，请先开战')
 const {alias,phase,condition,mod,skill,fx,face,size}=p
 Object.assign(u,{alias,phase,condition,mod,skill,fx,face,size})
 try{await publish()}catch(err){for(let key of Object.keys(u))if(!(key in old))delete u[key];Object.assign(u,old);throw err}
 if(epoch!==version)return
 render()
 if(p.cue!==''&&p.cue!=null)await playSlot(p.cue)
 note(title(p.id)+' · '+phase)
 }
 async function playSlot(index){
 let {slots,external}=library(),s=slots[Number(index)]
 if(!s)throw Error('场次已移除')
 let source=s.link?external.find(x=>x.url===s.link):null
 if(s.link&&!source)throw Error('曲库中缺少该曲目')
 await perform({preset:s.preset,slot:s.slot,bed:s.bed,actor:s.actor,caption:s.caption,effect:s.effect||'',layers:s.layers,front:s.front,source})
 }
 let reel=null,reelTick
 function stopReel(){
 clearTimeout(reelTick)
 if(reel)clearTimeout(reel.timer)
 reel=null;paintStudio()
 }
 function clockReel(delay){
 const r=reel
 if(!r||r.paused)return
 r.left=delay;r.until=Date.now()+delay
 r.timer=setTimeout(()=>{if(r===reel&&!r.paused)advanceReel()},delay)
 }
 async function advanceReel(){
 const r=reel
 if(!r||r.busy||!host)return
 if(!show){stopReel();note('时间轴仅在战斗中可用');return}
 clearTimeout(r.timer);r.paused=false
 if(!r.lines[r.index]){stopReel();note('时间轴结束 · 保持当前舞台');return}
 const line=r.lines[r.index]
 r.busy=true;r.error='';paintStudio()
 try{
 if(boothBusy)throw Error('上一条指令尚未完成，请稍后继续')
 let [op,id]=line.key.split(':')
 if(op==='show')await playSlot(id)
 else if(op==='phase')await applyPhase(sessionBook.profiles?.find(x=>x.key===id))
 else if(op==='fx')await perform({...manualBase(),actor:line.actor,effect:id,onlyEffect:true},true)
 else if(op==='sting')await strike(+id)
 else if(op==='song')await music.manual('song',id)
 else if(op==='stop')await music.manual('stop')
 else if(op==='end')await perform(null)
 else if(op==='camera'){
 let p=token(line.actor)?.position
 if(!p)throw Error('找不到取景单位')
 if(obr){
 let half=Number(id)
 await obr.viewport.animateToBounds({min:{x:p.x-half,y:p.y-half},max:{x:p.x+half,y:p.y+half},center:{x:p.x,y:p.y},width:half*2,height:half*2})
 }else{inspected=line.actor;inspect();markFocus([line.actor]);note('本机预演 · 取景 '+title(line.actor))}
 }else if(op!=='wait')throw Error('未识别的指令')
 if(reel!==r)return
 logPerformance('剧目',r.name+' · '+(r.index+1)+' / '+r.lines.length+' · '+(new Map(reelOptions()).get(line.key)||op))
 r.index++;r.paused=r.paused||op==='wait'||!!review
 r.left=r.duration=op==='wait'?0:line.delay*1000
 if(!r.paused)clockReel(r.left)
 }catch(e){r.paused=true;r.left=0;r.error=e.message;note('时间轴暂停 · '+e.message)}
 finally{r.busy=false;paintStudio()}
 }
 function pauseReel(){
  if(!reel||reel.paused)return
  reel.paused=true;clearTimeout(reel.timer)
  reel.left=Math.max(0,(reel.until||0)-Date.now())
 }
 function reelButtons(container){
 const r=reel
 if(!r)return
 let state=document.createElement('strong')
 state.textContent=r.name+'　'+Math.min(r.index+Number(r.busy),r.lines.length)+' / '+r.lines.length+(r.paused?'　等待':'')
 if(r.error)state.textContent+=' · '+r.error
 else if(!r.busy&&r.lines[r.index])state.textContent+=' · 下一条 '+(new Map(reelOptions()).get(r.lines[r.index].key)||'指令失效')
 clearTimeout(reelTick)
 if(!r.busy&&r.duration&&r.left>0){
  const clock=document.createElement('span'),meter=document.createElement('progress')
  clock.className='reelCountdown';clock.setAttribute('role','timer')
  meter.max=r.duration;meter.setAttribute('aria-label','本条等待进度')
  function update(){
   if(reel!==r)return
   const remaining=r.paused?r.left:Math.max(0,r.until-Date.now())
   clock.textContent=(r.paused?'暂停 · ':'')+(r.index===r.lines.length?'结束前 ':'剩余 ')+(Math.ceil(remaining/100)/10).toFixed(1)+' 秒'
   meter.value=r.duration-remaining
   if(!r.paused&&remaining>0)reelTick=setTimeout(update,100)
  }
  state.append(clock,meter);update()
 }
 let pause=act(r.paused?'继续演出':'暂停演出',()=>{
 if(r.paused){r.paused=false;clockReel(r.left)}
 else pauseReel()
 paintStudio()
 })
 let skip=act('跳过下一条',()=>{r.index++;advanceReel()})
 pause.disabled=r.busy||!!review
 skip.disabled=pause.disabled||r.index>=r.lines.length
 const stop=act('终止序列',stopReel);stop.disabled=r.busy
 container.append(state,pause,skip,stop)
 }
 function reelOptions(){
  return [['wait','等待主持人'],['camera:240','近景 · 本机'],['camera:700','全景 · 本机'],...quickOptions().filter(x=>!['pause','arm'].includes(x[0])),...stationCues.map(([n],i)=>['song:'+i,'配乐 · '+n]),['stop','停止配乐']]
 }
 function inspectReel(entry){
  const labels=new Map(reelOptions()),{slots,external}=library()
  return entry.lines.map((line,i)=>{
   const [op,id]=line.key.split(':')
   const phase=op==='phase'&&sessionBook.profiles?.find(p=>p.key===id)
   const slot=op==='show'?id:phase&&phase.cue!==''?phase.cue:null
   const scene=slot!=null?slots[Number(slot)]:null
   const warnings=[]
   if(!labels.has(line.key))warnings.push('指令失效')
   if(line.actor&&!token(line.actor)||op==='camera'&&!line.actor)warnings.push('取景或特效棋子缺失')
   if(phase&&(!token(phase.id)||!unit(phase.id)))warnings.push('阶段单位不在编队')
   if(slot!=null&&!scene)warnings.push('场次已移除')
   if(scene?.actor&&!token(scene.actor))warnings.push('登场棋子已离场')
   if(scene?.link&&!external.some(v=>v.url===scene.link))warnings.push('曲目已移除')
   if(op==='end'&&i!==entry.lines.length-1)warnings.push('收场后还有指令')
   const description=[labels.get(line.key)||'未知指令',line.actor&&token(line.actor)&&title(line.actor),op!=='wait'&&line.delay+' 秒'].filter(Boolean).join(' · ')
   return {description,error:warnings.join('、')}
  })
 }
 function startReel(entry){
  if(show?.persist)throw Error('请先结束等待')
  if(!host||workspace!=='live'||!show)throw Error('请先在表现层开战')
  if(reel||boothBusy||review||cuePreview||playing&&!resume)throw Error('请先结束当前演出或等到组后暂停')
  if(!entry?.lines?.length)throw Error('剧目为空')
  const issues=inspectReel(entry),bad=issues.findIndex(l=>l.error)
  if(bad>=0)throw Error('第 '+(bad+1)+' 条 · '+issues[bad].error)
  $('sheet').close();reel={...structuredClone(entry),index:0,paused:false,busy:false};advanceReel()
 }
 function callReel(){
  const {area,button,status}=work('调用剧目 · 全桌演出')
  area.dataset.private='true'
  const all=sessionBook.reels||[]
  const pick=field(area,'已保存剧目',all.map((r,i)=>[String(i),r.name]))
  const list=document.createElement('ol')
  const start=button('开始全桌演出',()=>startReel(all[+pick.value]))
  function preview(){
   list.replaceChildren()
   const lines=inspectReel(all[+pick.value]),invalid=lines.filter(l=>l.error).length
   start.disabled=!show||!!invalid||!lines.length
   status.textContent=[!show&&'只读核对 · 开战后才能播放',invalid&&invalid+' 条需回配置层修复',!lines.length&&'空剧目'].filter(Boolean).join(' · ')
   for(const {description,error} of lines){
    const row=document.createElement('li')
    row.textContent=description+(error?'　⚠ '+error:'')
    list.append(row)
   }
  }
  pick.onchange=preview;preview()
  area.append(list,start)
 }
 function timelineDesk(){
 const {area,button}=work('场记 · 演出时间轴')
 const all=sessionBook.reels||[]
 const pick=field(area,'剧目',[['','新剧目'],...all.map(x=>[x.id,x.name])])
 const name=control(area,'名称','新剧目',30)
 const list=document.createElement('section')
 let lines=[]
 const opts=reelOptions()
 const who=field(area,'特效 / 取景棋子',[['','舞台中心'],...optionList(items)],inspected)
 const what=field(area,'演出指令',opts)
 const delay=control(area,'执行后等待秒数','2')
 function draw(){
 list.replaceChildren()
 lines.forEach((line,i)=>{
 let row=document.createElement('div');row.className='formLine'
 row.append((i+1)+'　'+(new Map(opts).get(line.key)||'已失效')+' '+(line.actor?title(line.actor):'')+'　'+line.delay+'s',
 act('↑',()=>{if(i){[lines[i-1],lines[i]]=[line,lines[i-1]];draw()}}),act('移除',()=>{lines.splice(i,1);draw()}))
 list.append(row)
 })
 }
 pick.onchange=()=>{let v=all.find(x=>x.id===pick.value);lines=structuredClone(v?.lines||[]);name.value=v?.name||'新剧目';draw()}
 function save(){
 if(!lines.length||!name.value.trim())throw Error('请填写名称并添加指令')
 let entry={id:pick.value||crypto.randomUUID(),name:name.value.trim(),lines:structuredClone(lines)}
 persistBook({...sessionBook,reels:[...all.filter(x=>x.id!==entry.id),entry]})
 return entry
 }
 area.append(button('加入序列',()=>{
 if(!Number.isFinite(+delay.value)||+delay.value<0||+delay.value>86400)throw Error('请核对等待时间')
 if(what.value.startsWith('camera')&&!who.value)throw Error('取景需要指定棋子')
 lines.push({key:what.value,actor:/^(camera|fx):/.test(what.value)?who.value:'',delay:+delay.value});draw()
 }),list,button('保存剧目',()=>{save();$('sheet').close()}))
 if(workspace==='live')area.append(button('保存并开演',()=>startReel(save())))
 else area.append('保存后从「表现 → 演出键 → 调用剧目」开演。')
 }

 function characterDesk(){
 let {area,button}=work('乘客证 · 仅保存在本机')
 let savedCards=sessionBook.cards||[]
 let who=field(area,'绑定棋子',optionList(controlled()),own()?.id||inspected)
 let pick=field(area,'读取档案',[['','新建'],...savedCards.map(c=>[c.id,c.name])],sessionBook.links?.[who.value])
 let inputs={}
 for(let [k,t] of Object.entries({name:'姓名',rank:'位格',aspect:'性相',resource:'资源与层数',skills:'秘仪 · 每行一项',rituals:'仪轨 · 每行一项',notes:'私人笔记'})){
 inputs[k]=control(area,t,'',k==='name'?40:1200,['skills','rituals','notes'].includes(k))
 }
 pick.onchange=()=>{
 let v=savedCards.find(c=>c.id===pick.value)
 for(let [k,n] of Object.entries(inputs))n.value=v?.[k]??(k==='name'&&who.value?title(who.value):'')
 }
 who.onchange=()=>{pick.value=sessionBook.links?.[who.value]||'';pick.onchange()}
 pick.onchange()
 area.append('同一房间换图后可选择新棋子，重新绑定已保存的乘客证。只有确认声明的文字会被公开。',button('保存并绑定',()=>{
 if(!who.value||!inputs.name.value.trim())throw Error('请选择棋子并填写姓名')
 let c={id:pick.value||crypto.randomUUID()}
 for(let [k,n] of Object.entries(inputs))c[k]=n.value.trim()
 persistBook({...sessionBook,cards:[...savedCards.filter(v=>v.id!==c.id),c],links:{...sessionBook.links,[who.value]:c.id}})
 localStorage.setItem(key+'/private/'+uid+'/@mine',who.value)
 $('sheet').close();render()
 }))
 }
 function playerTools(){
 const u=own()
 if(!u)return
 const c=sessionBook.cards?.find(x=>x.id===sessionBook.links?.[u.id])
 const strip=document.createElement('div');strip.className='cardStrip'
 const incoming=state.units.filter(x=>x.target===u.id).map(x=>title(x.id))
 strip.textContent=[c?.name,c?.rank,c?.aspect,c?.resource,unitCondition(u),incoming.length?'指向我 · '+incoming.join('、'):''].filter(Boolean).join('　')
 toolsBar.append(strip)
 for(let [kind,text] of [['交锋',[u.skill,c?.skills].filter(Boolean).join('\n')],['仪轨',c?.rituals||'']]){
 for(let skill of new Set(text.split('\n').map(s=>s.trim()).filter(Boolean))){
 let b=act((kind==='仪轨'?'◇ ':'◆ ')+skill.slice(0,20),()=>useSkill(b.dataset,targetPick))
 b.className='ritual';b.title=skill;b.disabled=playing||remote
 Object.assign(b.dataset,{actor:u.id,kind,move:skill.slice(0,96),caption:skill.slice(0,24)})
 toolsBar.append(b)
 }
 }
 }
 async function useSkill(data,target,point){
 if(!own()||own().id!==data.actor||playing||remote||host)return
 if(point&&obr){
 let choices=items.filter(it=>it.id!==data.actor&&(data.kind==='仪轨'||unit(it.id)&&unit(it.id).side!==own().side))
 let near=await Promise.all(choices.map(async it=>{
 try{let p=await obr.viewport.transformPoint(it.position);return {id:it.id,d:Math.hypot(point.x-p.x,point.y-p.y)}}catch{return {d:Infinity}}
 }))
 let hit=near.sort((a,b)=>a.d-b.d)[0]
 if(!hit||hit.d>52){note('未命中棋子，可拖至头像或选中地图目标再点能力');return}
 target=hit.id
 }
 if(playing||remote||own()?.id!==data.actor)return
 declare(data.actor,target,data)
 }
 root.addEventListener('skilldrop',e=>useSkill(...e.detail))
 bindSkillDrag(root,{x:20,y:56},detail=>root.dispatchEvent(new CustomEvent('skilldrop',{detail})))

 function cueCard(target){
  const scene=document.createElement('canvas'),caption=document.createElement('p')
  scene.width=600;scene.height=220;scene.setAttribute('aria-label','本机布景示意')
  target.append(scene,caption)
  return (s,base,actorNames)=>{
    const c=s.cue
    base=c||base||manualBase()
    const ctx=scene.getContext('2d')
    ctx.clearRect(0,0,600,220)
    const layers=weatherSpec(base)?.layers||villagePresets[base.preset]||[0,0,0,0]
    const atmosphere=layers.map((n,i)=>n?['湿雾','干花','余火','血色'][i]+' '+n+'%':'').filter(Boolean).join(' · ')
    paintVillage(ctx,600,220,{layers,speed:1},2400)
    paintFront(ctx,600,220,skyConfig(base.front),2400)
    const id=s.actor||c?.actor
    const actor=id?actorNames.get(id)||(token(id)?title(id):'待重绑棋子'):'全场'
    stageTitle(ctx,600,220,{start:Date.now()-850,name:id?actor:'',caption:s.caption||c?.caption||'',effect:s.fx||c?.effect||''})
    const music=c?.link?(c.link.startsWith('@rebind-')?'外链需重选':'外链配乐'):!c||c.stage?'保留配乐':stationCues[c.slot]?.[0]||'停止配乐'
    caption.textContent=[actor,atmosphere||base.preset,base.front?.kind,s.fx||c?.effect,music].filter(Boolean).join(' · ')+'\n字幕　'+(s.caption||c?.caption||'无')
  }
 }
 // Snapshot the current desk for the host. Previewing a destination never runs its cues.
 function transitionSummary(target){
  const live=manualBase(),n=target===cuePlan?cueIndex:storedCursor(target)?.index||0
  const at=target.steps[n],cue=at?.cue
  const sky=data=>{
   const layers=data.layers||villagePresets[data.preset]||[]
   const active=layers.map((v,i)=>v&&['湿雾','干花','余火','血色'][i]+' '+v+'%').filter(Boolean)
   return [data.front?.kind||'无天气',active.join('、')||'无图层'].join(' · ')
  }
  const result=['现场　'+sky(live),'声音　'+[music.current().title||'无配乐',soundscapes[live.bed]||'无环境声'].join(' · ')]
  try{
   const all=casts().views(items).filter(v=>v.live.length)
   const current=all.filter(v=>v.b.plan===(sessionBook.encounterId||'@free'))
   const other=all.filter(v=>!current.includes(v))
   if(current.length)result.push('本场投放　'+current.map(v=>'第 '+v.number+' 批 × '+v.live.length).join('、'))
   if(other.length)result.push('另有在场　'+other.map(v=>v.b.name+' × '+v.live.length).join('、')+'，可到「投放批次」管理')
  }catch{result.push('投放记录不可用，请核对地图')}
  if(!at)result.push('目标场次已播完，需要重新选步。')
  else{
   result.push('待播 '+(n+1)+'　'+at.title)
   result.push(cue?'布景　'+sky(cue):'天气与图层沿用现场')
   result.push(!cue||cue.stage?'声音沿用现场':'声音　'+(cue.link?'外链配乐':stationCues[cue.slot]?.[0]||'停止配乐')+' · '+(soundscapes[cue.bed]||'无环境声'))
  }
  return result.join('\n')
 }
 function openScript(sample=false){
  const stamp=epoch
  scriptDesk({work,transitionSummary,browse:sample==='browse',batches:activeCasts(),buttonFactory:act,book:sessionBook,motifs,active:sessionBook.encounterId,config:workspace==='config',cueCard,pauseTypes,check:readiness,sample:sample===true,
   position:p=>{
    const cursor=storedCursor(p)
    if(!cursor)return ''
    return cursor.retry?'待补播':cursor.index>=p.steps.length?'已播完':'待播 '+(cursor.index+1)
   },
   apply:async(prior,next,id,op,stepIndex,hide)=>{
    if(stamp!==epoch||!host||sessionBook!==prior||!$('sheet').open)throw Error('配置已变化，请重新打开剧本')
    if(boothBusy||resetBusy||playing||placing||reel)throw Error('请等待当前操作结束')
    if(op!=='pick'&&workspace!=='config')throw Error('请回到配置层')
    if(show?.persist)throw Error('请先结束等待')
    resetTransport()
    if(hide){
     await concealCasts(sessionBook.encounterId||'@free')
     if(stamp!==epoch||!host||prior!==sessionBook||!$('sheet').open)throw Error('配置已变化，请重新打开剧本')
    }
    if(cuePreview)climate()
    persistBook({...next,encounterId:id})
    const plan=selectedEncounter()
    boothMessage=(op==='import'?'剧本已导入':'已选定')+' · '+plan.name
    inspect();savePlayhead()
    if(op==='edit'){editEncounter(stepIndex);return}
    if(op==='import'){
     openScript('browse')
     $('sheet').querySelector('.boothNotice').textContent='已新增 '+next.scriptBooks.at(-1).scenes.length+' 场 · 可试演或开场检查'
    }else{
     $('sheet').close()
     if(op==='test')rehearsePlan(plan,{stopFlagged:true})
    }
   }
  })
 }
 function packageDesk(sample=false){
  const {area,button,status}=work('单场遭遇包')
  area.dataset.private='true'
  const plans=sessionBook.encounters||[]
  const tip=document.createElement('p')
  tip.textContent='带出已保存的步骤、关联阶段、名单和模板。包含未公开的剧透与棋子引用，不含战役笔记、外链地址或战报。仅供主持人使用。'
  if(plans.length)area.append(tip)
  if(plans.length){
   const pick=field(area,'导出方案',plans.map(p=>[p.id,p.name]),sessionBook.encounterId)
   area.append(button('导出遭遇包',()=>{
    const book=sessionBook,plan=book.encounters.find(p=>p.id===pick.value)
    const data=portableEncounter(plan,book.packs?.find(p=>p.key===plan.id),book.monsters,book.profiles)
    mergeEncounter(data,{})
    archiveFile(data)
    return '已生成单场包 · 外链曲目需在目标场次重选'
   }))
  }
  let pending,request=0
  const preview=document.createElement('div')
  preview.className='packagePreview'
  function showPackage(raw,result){
   const book=result.next,plan=book.encounters.at(-1),pack=book.packs.at(-1)
   const actorNames=new Map(castOptions(pack))
   const roster=document.createElement('p')
   const pick=document.createElement('select')
   pick.setAttribute('aria-label','导入前查看步骤')
   roster.textContent=plan.name+' · '+(pack.rows.map(r=>r.name+' × '+r.count).join('、')||'未配置怪物')
   preview.replaceChildren(roster,pick)
   const draw=cueCard(preview)
   plan.steps.forEach((s,i)=>pick.add(new Option((i+1)+' / '+plan.steps.length+' · '+timedStepTitle(s),i)))
   pick.onchange=()=>{
    const n=pick.selectedIndex,s=plan.steps[n],c=s.cue
    const base=c||plan.steps.slice(0,n).reverse().find(v=>v.cue)?.cue||manualBase()
    draw(s,base,actorNames)
   }
   pick.onchange();pending=raw
  }
  const file=document.createElement('input')
  file.type='file';file.accept='.json';file.setAttribute('aria-label','选择遭遇包')
  file.onchange=async()=>{
   const ticket=++request;pending=null;status.textContent='';preview.replaceChildren()
   const f=file.files[0];if(!f)return
   try{
    if(f.size>12000000)throw Error('文件过大，请使用 12 MB 以内的 JSON 文件')
    const raw=JSON.parse(await f.text())
    if(ticket!==request)return
    const result=mergeEncounter(raw,sessionBook)
    showPackage(raw,result);status.textContent='将新增 · '+result.description
   }catch(e){if(ticket===request)status.textContent=e.message}
  }
  function example(){
   request++;file.value='';pending=null;preview.replaceChildren()
   const raw=exampleEncounter()
   showPackage(raw,mergeEncounter(raw,sessionBook))
   return '示例待导入 · 3 步，2 枚占位单位。导入后可直接整场试演。'
  }
  if(plans.length)area.append(document.createElement('hr'))
  area.append('导入前可逐步查看布景示意。导入不会投放棋子或播出。',file,button('载入三步示例',example),preview,button('导入为新遭遇',()=>{
   if(!pending)throw Error('请先选择有效的遭遇包')
   if(!host||playing||reel||boothBusy||placing)throw Error('请先结束当前操作')
   const result=mergeEncounter(pending,sessionBook)
   persistBook(result.next);pending=null;preview.replaceChildren();file.value='';inspect()
   return '已选中 · '+result.description+'。请做开场检查。'
  }),button('开场检查',()=>{readiness()}))
  if(sample===true)try{status.textContent=example()}catch(e){status.textContent=e.message}
 }
 function archiveDesk(){
 const {area,button,status}=work('历石 · 战役存档')
 area.dataset.private='true'
 const prefix=key+'/private/'+uid+'/'
 function collect(){
 let {slots,external}=library()
 const notes=Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith(prefix)).map(k=>[k.slice(prefix.length),localStorage.getItem(k)]))
 const data={format:'westmarch/3.5',gm:host,book:sessionBook,notes}
 if(host)Object.assign(data,{slots,songs:external})
 return data
 }
 function restore(file){
 const data=validateArchive(file,host)
 if(reel||playing||boothBusy)throw Error('请先结束演出与战斗')
 let edits=[[scope,JSON.stringify(data.book)],...Object.entries(data.notes).map(([k,v])=>[prefix+k,v])]
 if(host)edits.push(['wm:cue-sheet/'+uid,JSON.stringify(data.slots)],['wm:music-library/'+uid,JSON.stringify(data.songs)])
 let prev=edits.map(([k])=>[k,localStorage.getItem(k)])
 localStorage.setItem(scope+'/previous',JSON.stringify(collect()))
 try{for(let [k,v] of edits)localStorage.setItem(k,v)}catch(err){
 for(let [k,v] of prev)if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)
 throw err
 }
 loadBook();render();archiveDesk()
 }
 if(host){
 const label=control(area,'存档名','第 '+state.round+' 轮 · '+new Date().toLocaleDateString())
 area.append(button('记录当前战局',()=>{
 if(playing||reel||!label.value.trim())throw Error('请先结束演出、结算并填写名称')
 let save=structuredClone({name:label.value,units:state.units.map(u=>({...u,label:title(u.id)})),log:state.log,past:state.past||[],skin:styleIndex(),theme:state.theme,weather:state.weather,round:state.round,order:state.order})
 persistBook({...sessionBook,saves:[save,...sessionBook.saves||[]]});archiveDesk()
 }))
 const saves=sessionBook.saves||[]
 if(saves.length){
 let pick=field(area,'战局',saves.map((s,i)=>[String(i),s.name]))
 let mapping=document.createElement('div');area.append(mapping)
 pick.onchange=()=>{
 mapping.replaceChildren()
 let save=saves[+pick.value]
 let rows=save.units.map(u=>field(mapping,u.label||u.id,[['','请选择棋子'],...optionList(items)],u.id))
 mapping.append(button('还原为未发布草稿',()=>{
 if(playing||reel||boothBusy||pending.size)throw Error('请先完成当前操作')
 let ids=rows.map(s=>s.value)
 if(ids.some(x=>!token(x))||new Set(ids).size!==ids.length)throw Error('请为每个角色指定不同的在场棋子')
 let links=new Map(save.units.map((u,i)=>[u.id,ids[i]])),map=x=>links.get(x)||''
 let src=structuredClone(save)
 let units=src.units.map(u=>({...u,id:map(u.id),extra:u.extra?.map(x=>({...x,target:map(x.target)})),target:map(u.target),face:map(u.face),object:map(u.object)}))
 const remap=l=>({...l,ids:l.ids.map(id=>map(id)||id)})
 let log=src.log.map(remap),past=(src.past||[]).map(remap)
 let order=(Array.isArray(src.order)?src.order:[]).flatMap(k=>{try{return [JSON.stringify(JSON.parse(k).map((id,i)=>i<2?map(id):id))]}catch{return []}})
 clearTimeout(timer);undo=structuredClone(state);endArrow();clearPractice()
 state={units,log,past,resetId:crypto.randomUUID(),skin:src.skin||0,round:src.round,weather:weatherSpec(src.weather),theme:themes.includes(src.theme)?src.theme:themes[0],order}
 exchange.clear();drafts.clear()
 revision++;dirty=true;chosen='';focus=[];dock.roll(null);$('sheet').close();climate();render();note('已恢复草稿 · 请核对后手动发布')
 }))
 }
 pick.onchange()
 }
 }
 const file=document.createElement('input');file.type='file';file.accept='.json'
 let pendingFile
 const restoreBtn=button('确认恢复本机档案',()=>{if(!pendingFile)throw Error('请先选择存档');restore(pendingFile)})
 file.onchange=async()=>{
 pendingFile=null
 try{
 let f=file.files[0];if(!f||f.size>12000000)throw Error('请使用小于 12 MB 的 JSON 文件')
 let raw=JSON.parse(await f.text(),(k,v)=>['__proto__','prototype','constructor'].includes(k)?undefined:v)
 pendingFile=validateArchive(raw,host);status.textContent='将替换本机档案 · 乘客证 '+(pendingFile.book.cards||[]).length+' 张，战局 '+(pendingFile.book.saves||[]).length+' 份'
 }catch(e){status.textContent=e.message}
 }
 area.append(document.createElement('hr'),'备份含私密资料，仅供本人保存。恢复会替换档案并合并同名笔记，不自动发布。',button('导出 JSON',()=>archiveFile(collect())),file,restoreBtn)
 if(localStorage.getItem(scope+'/previous'))area.append(button('撤销上次导入',()=>restore(JSON.parse(localStorage.getItem(scope+'/previous')))))
 }

 const accents=['暮钟车站','黑章 · 聚巢','月章 · 夜访','病村 · 干花']
 const stings=['到站钟','票钳','碎裂','低鸣','倒转']
 const strikeChannel='cn.westmarch/sting1'
 let lastSting=0
 async function strike(i){
 if(!host||!stings[i])return
 if(!show)throw Error('请先在演出席开战')
 if(obr)await obr.broadcast.sendMessage(strikeChannel,{i},{destination:'REMOTE'})
 music.sting(i,true)
 }
 if(obr)obr.broadcast.onMessage(strikeChannel,({data})=>{
 if(!show||!Number.isInteger(data?.i)||!stings[data.i]||Date.now()-lastSting<350)return
 lastSting=Date.now();music.sting(data.i,false)
 })
 function accentsDesk(){
 let {area,button}=work('车站印记 · 主题与音效')
 const style=field(area,'全桌主题',accents,accents[state.skin||0])
 area.append(button('应用主题',async()=>{
 if(playing||dirty&&!offline||boothBusy)throw Error('请先完成结算并发布编队')
 let prev=state.skin;state.skin=style.selectedIndex
 try{await publish()}catch(e){state.skin=prev;throw e}
 render();$('sheet').close()
 }))
 area.append(document.createElement('hr'),'现场音效 · 发送给开启收听的成员')
 stings.forEach((s,i)=>area.append(button(s,()=>strike(i))))
 area.append(document.createElement('hr'),'在快捷栏绑定常用声音，或将声音作为时间轴指令。')
 }
 function styleIndex(){return Number.isInteger(state.skin)&&accents[state.skin]?state.skin:0}

 function quickOptions(){
 return [['pause','组后暂停'],['arm','复核'],['end','收场'],...stings.map((s,i)=>['sting:'+i,s]),...motifs.slice(1).map(m=>['fx:'+m,m]),...library().slots.map((s,i)=>['show:'+i,s.name]),...(sessionBook.profiles||[]).map(p=>['phase:'+p.key,title(p.id)+' · '+p.phase])]
 }
 let padOpen=false,padKeys=false
 const padTheme=()=>show?.preset||state.weather?.preset||'常态'
 const padBindings=()=>sessionBook.keys?.[padTheme()]??sessionBook.keys?.['常态']??['arm','pause']
 function bindKeys(){
 let {area,button}=work('调度快捷栏 · 当前布景')
 let theme=padTheme(),opts=[['','空位'],...quickOptions()]
 const current=field(area,'预设布景',[...new Set(['常态',theme,...Object.keys(villagePresets),'无动效'])],theme)
 const hint=document.createElement('small');hint.textContent='未单独配置的布景使用常态。拖动两个选择框可交换位置。';area.append(hint)
 const drafts=new Map()
 let cells=Array.from({length:8},(_,i)=>field(area,'车票 '+(i+1),opts,sessionBook.keys?.[theme]?.[i]||''))
 current.onchange=()=>{
  drafts.set(theme,cells.map(s=>s.value));theme=current.value
  const saved=drafts.get(theme)||sessionBook.keys?.[theme]||[]
  cells.forEach((s,i)=>s.value=saved[i]||'');save.textContent='保存 · '+theme
 }
 for(let [i,s] of cells.entries()){
 s.draggable=true;s.ondragstart=e=>e.dataTransfer.setData('text/plain',String(i))
 s.ondragover=e=>e.preventDefault()
 s.ondrop=e=>{e.preventDefault();let other=cells[e.dataTransfer.getData('text/plain')];if(other instanceof HTMLSelectElement)[s.value,other.value]=[other.value,s.value]}
 }
 const save=button('保存 · '+theme,()=>{persistBook({...sessionBook,keys:{...sessionBook.keys,[theme]:cells.map(s=>s.value)}});$('sheet').close()})
 area.append(save,button('恢复默认绑定',()=>{
  const keys={...sessionBook.keys};delete keys[theme];persistBook({...sessionBook,keys});$('sheet').close()
 }))
 }
 async function runQuick(key){
 if(!host||boothBusy||resetBusy||root.hidden)return
 let [op,id]=key.split(':')
 if(op==='end'&&playing)return note('请等待本轮交锋结束')
 if(op==='end'&&show){
  const {area,button}=work('确认收场')
  area.append('将撤下现场舞台并停止时间轴，战况保留。',button('确认收场',async()=>{
   if(playing||boothBusy||!host)return '请等待当前操作结束'
   boothBusy=true
   try{await perform(null);$('sheet').close()}finally{boothBusy=false;inspect()}
  }))
  return
 }
 if(op==='pause'){if(playing)$('hold').click();else note('请在连战中使用组后暂停');return}
 if(op==='arm')return command({op,request:crypto.randomUUID()})
 boothBusy=true;inspect()
 try{
 if(op==='show')await playSlot(id)
 if(op==='sting')await strike(+id)
 if(op==='phase')await applyPhase(sessionBook.profiles?.find(x=>x.key===id))
 if(op==='end')await perform(null)
 if(op==='fx')await perform({...manualBase(),actor:token(inspected)?inspected:'',effect:id,onlyEffect:true},true)
 if(op!=='end')logPerformance('演出键',new Map(quickOptions()).get(key))
 }catch(e){note(e.message)}finally{boothBusy=false;inspect();paintStudio()}
 }
 function paintStudio(){
 paintLayers()
 syncTestButtons()
 root.dataset.skin=styleIndex();toolsBar.replaceChildren();quickBar.replaceChildren();toolsBar.hidden=!uid
 if(!uid)return
 toolsBar.append(act('乘客证',characterDesk),act('历石存档',archiveDesk))
 toolsBar.firstChild.className='openCard';toolsBar.lastChild.className='openArchive'
 if(!host){toolsBar.append(act('个人线索册',()=>clues.open()));playerTools()}
 if(host){
 toolsBar.append(act('印记与音效',accentsDesk),act('时间轴',timelineDesk),act('怪物档案',()=>phaseDesk()),act('快捷栏',bindKeys))
 for(let b of toolsBar.children)if(['印记与音效','时间轴','怪物档案','快捷栏'].includes(b.textContent))b.className='catalogueItem'
 const opts=new Map(quickOptions()),keys=padBindings().slice(0,8)
 const expanded=workspace==='live'&&padOpen&&!learning
 quickBar.classList.toggle('padExpanded',expanded)
 if(workspace==='live'&&!learning){
  const toggle=act(expanded?'收起':'演出键',()=>{padOpen=!padOpen;padKeys=false;paintStudio()})
  toggle.className='padToggle';toggle.setAttribute('aria-expanded',String(expanded))
  quickBar.append(toggle)
  if(expanded){
   if(sessionBook.reels?.length){const invoke=act('调用剧目',callReel);invoke.disabled=!!reel||!!review;invoke.title=show?'选择已保存的时间轴':'开战前可核对剧目';quickBar.append(invoke)}
   const keysBtn=act(padKeys?'数字键已开':'数字键已关',()=>{padKeys=!padKeys;paintStudio()})
   keysBtn.setAttribute('aria-pressed',String(padKeys));quickBar.append(keysBtn)
  }
 }
 let shown=0
 for(let [i,k] of keys.entries())if(opts.has(k)){
 const b=act((i+1)+' '+(k==='arm'&&armed?'已预约复核':opts.get(k)),()=>runQuick(k))
 b.className='fastKey';b.title=b.textContent
 b.dataset.pad=String(i+1)
 if(expanded){
  b.disabled=(!show&&/^(end|sting:|fx:|show:)/.test(k))||(k==='pause'&&!playing)||(k==='end'&&playing)
  quickBar.append(b)
 }else if(shown++<2)quickBar.append(b)
 else toolsBar.append(b)
 }
 }
 }

 const guide=document.createElement('section')
 guide.className='routeCard'
 const heading=root.querySelector('.bar')
 heading.after(guide)
 let workspace='live',historyFilter='all',historyPick=null,historyQuery='',layerStamp=null
 bindPerformanceKeys(root)
 const modes=document.createElement('section')
 modes.className='bar gmLayers'
 heading.after(modes)
 const pauseTypes={off:'关闭',nth:'第 N 组',tie:'双方同点',gap:'点差 ≤ N',low:'任一总点 ≤ N',actor:'指定单位参与'}
 function pauseKey(){return selectedEncounter()?.id||'@free'}
 function pauseRule(){return sessionBook.pauseRules?.[pauseKey()]??null}
 function setPause(rule){
  const pauseRules={...sessionBook.pauseRules}
  if(rule&&rule.type!=='off')pauseRules[pauseKey()]=rule
  else delete pauseRules[pauseKey()]
  persistBook({...sessionBook,pauseRules})
 }
 function pauseActors(){
  const plan=selectedEncounter()
  return [...(plan?castOptions(sessionBook.packs?.find(p=>p.key===plan.id)):[]),...optionList(state.units.filter(u=>token(u.id)))]
 }
 function pauseTarget(rule){return rule?.type==='actor'?rule.actor:rule?.only}
 function pauseActor(actor){
  if(actor?.startsWith('@spawn:')&&!pauseActors().some(([id])=>id===actor))return ''
  try{return castActor(actor)}catch{return ''}
 }
 function pauseLabel(rule=pauseRule()){
  if(!rule||rule.type==='off')return '条件暂停'
  const target=pauseTarget(rule)
  return pauseTypes[rule.type].replace('N',rule.n)+(target?' · '+(pauseActors().find(([id])=>id===target)?.[1]||'单位缺失'):'')
 }
 function pauseMatch(e){
  return turns.shouldPause(pauseRule(),currentStep,e.tot,focus,pauseActor)
 }
 function pauseDesk(){
  const {area,button}=work('公布前暂停')
  area.append('仅用于「'+(selectedEncounter()?.name||'自由遭遇')+'」')
  const rule=pauseRule()||{}
  const type=field(area,'正式投掷 · 每组首掷',Object.entries(pauseTypes),rule.type||'off')
  const n=control(area,'N',rule.n??1,4);n.type='number'
  const actors=pauseActors(),target=pauseTarget(rule)
  if(target&&!actors.some(([id])=>id===target))actors.unshift([target,'原单位缺失，请重选'])
  const actor=field(area,'参与者',[['','不限参与者'],...actors],target)
  const freq=field(area,'命中后',[['once','仅一次，随后关闭'],['repeat','每次命中都暂停']],rule.repeat?'repeat':'once')
  type.onchange=()=>{
   n.parentNode.hidden=!['nth','gap','low'].includes(type.value)
   actor.parentNode.hidden=freq.parentNode.hidden=type.value==='off'
   actor.options[0].text=type.value==='actor'?'请选择单位或本批怪物':'不限参与者'
  }
  type.onchange()
  area.append(button('保存条件',()=>{
   const value=Number(n.value)
   if(!n.parentNode.hidden&&(!n.value||!Number.isInteger(value)||value<(type.value==='nth'?1:type.value==='gap'?0:-99)||value>999))return '请检查 N 的整数范围'
   if(type.value==='actor'&&!actor.value)return '请选择单位或本批怪物'
   if(type.value!=='off'&&actor.value&&!pauseActors().some(([id])=>id===actor.value))return '原单位缺失，请重选参与者'
   setPause({type:type.value,n:n.parentNode.hidden?1:value,actor:type.value==='actor'?actor.value:'',only:type.value==='actor'?'':actor.value,repeat:freq.value==='repeat'})
   $('sheet').close();inspect();note('已设置 · '+pauseTypes[type.value])
  }))
 }
 function special(){
  if(playing&&!review&&!resume){
   if(currentStep<totalSteps&&!hold)$('hold').click()
   note(currentStep<totalSteps?'已预约组后暂停 · 停稳后点临时插演':'最后一组播报中，结束后可插演')
   return
  }
  const {area,button}=work('临时插演 · 不改骰点')
  const actor=field(area,'焦点',[['','全场'],...optionList(state.units.filter(u=>token(u.id)))],inspected)
  const fx=field(area,'特效',[['','仅字幕'],...motifs],'')
  const caption=control(area,'公开字幕','',44)
  area.append(button('立即播给全桌',async()=>{
   if(!show)return '请先开战'
   if(boothBusy)return '请等待当前演出指令完成'
   if(playing&&!review&&!resume)return '请先等到组后暂停或复核'
   if(!fx.value&&!caption.value.trim())return '请选择特效或输入字幕'
   boothBusy=true
   try{
    await perform({...manualBase(),effect:fx.value,actor:actor.value,caption:caption.value.trim(),onlyEffect:!!fx.value},true)
    logPerformance('临时插演',[actor.value&&title(actor.value),fx.value,caption.value.trim()].filter(Boolean).join(' · '))
    $('sheet').close();note('已插演 · 保留原交锋进度')
   }finally{boothBusy=false;inspect()}
  }))
 }
 function callPlan(){
  const {area,button}=work('调用遭遇')
  area.dataset.private='true'
  const plans=sessionBook.encounters||[]
  const search=control(area,'查找遭遇','',60)
  search.type='search';search.placeholder='遭遇名、步骤名或怪物名'
  const choice=field(area,'当前方案',[],'')
  const description=document.createElement('p')
  choice.onchange=()=>{
   apply.disabled=choice.selectedIndex<0
   if(apply.disabled){description.textContent='未找到匹配的遭遇';return}
   const plan=plans.find(p=>p.id===choice.value),rows=pack(plan)
   const cursor=plan===cuePlan?captureCursor():storedCursor(plan)
   const n=cursor?.index||0
   const step=!plan?'自由遭遇 · 不使用步骤':!plan.steps[n]?'已播完 · 可重新选步':
    (cursor?.retry?'仅补播':'待播')+' '+(n+1)+' / '+plan.steps.length+' · '+plan.steps[n].title
   const rule=sessionBook.pauseRules?.[plan?.id||'@free']
   description.textContent=[step,rows.length&&'名单 · '+rows.map(r=>r.name+' × '+r.count).join('、'),
    rule&&'暂停 · '+(rule.type==='actor'?'指定单位':pauseTypes[rule.type].replace('N',rule.n)+(rule.only?' · 限定参与者':''))].filter(Boolean).join('\n')
   description.style.whiteSpace='pre-line'
  }
  function pack(plan){return sessionBook.packs?.find(p=>p.key===(plan?.id||'@free'))?.rows||[]}
  const batchCount=workspace==='live'?activeCasts():0
  const hide=batchCount?batchToggle(area,batchCount):null
  const apply=button('切换方案',async()=>{
   if(boothBusy||reel||placing||playing)return '请等待当前操作结束'
   if(show?.persist)return '请先结束等待'
   const prior=sessionBook,target=choice.value
   resetTransport()
   if(hide?.checked&&target!==prior.encounterId)await concealCasts(prior.encounterId||'@free')
   if(prior!==sessionBook||!host||!$('sheet').open)return '请重新选择场次'
   persistBook({...prior,encounterId:target});inspect();savePlayhead();$('sheet').close()
  })
  search.oninput=()=>{
   const current=choice.value||selectedEncounter()?.id,term=search.value.trim().toLowerCase()
   const matches=[null,...plans].filter(plan=>[plan?.name||'自由遭遇',...(plan?.steps||[]).map(s=>s.title),...pack(plan).map(r=>r.name)].join(' ').toLowerCase().includes(term))
   choice.replaceChildren(...matches.map(p=>new Option(p?.name||'自由遭遇',p?.id||'')))
   if(current&&matches.some(p=>p?.id===current))choice.value=current
   choice.onchange()
  }
  search.oninput();area.append(description,apply)
 }
 function monsters(mode){
  const u=unit(inspected),plan=selectedEncounter()
  monsterDesk({work,field,control,book:sessionBook,plan:selectedEncounter(),mode,artwork:optionList(items.filter(t=>t.type==='IMAGE'&&t.layer==='CHARACTER'&&t.image?.url&&t.grid)),
   source:u&&{...u,name:title(u.id),art:token(u.id)?.image?.url?u.id:''},
   save:changes=>{
    if(!host||playing||placing||plan!==selectedEncounter())throw Error('请在原遭遇备战时操作')
    persistBook({...sessionBook,...changes});return sessionBook
   },goLive:workspace==='config'?()=>{
    if(placing||playing||!host||plan!==selectedEncounter())throw Error('请先等待当前操作完成')
    if(cuePreview)climate()
    workspace='live';padKeys=false;paintStudio();inspect()
   }:null,place:placeMonsters,preview:obr?previewMonsters:null,clearPreview:clearSpawnPreview})
 }
 let placing=false,spawnPreview=null,spawnVersion=0
 const spawnTag='cn.westmarch/spawn-preview'
 function clearSpawnPreview(){
  spawnVersion++
  const old=spawnPreview;spawnPreview=null
  if(old)obr.scene.local.deleteItems(old.ids).catch(()=>note('落点标记清理失败，重载可清理'))
 }
 window.addEventListener('pagehide',clearSpawnPreview)
 async function previewMonsters(rows,shape){
  clearSpawnPreview()
  return placeMonsters(rows,shape,true)
 }
 function castKey(id){return scope+'/cast/'+id}
 function casts(){return castBatchStore(scope,key,offline)}
 function liveCastIds(planId){
  return casts().views(items).filter(v=>v.live.length&&v.b.plan===(planId||'@free')).map(v=>v.b.id)
 }
 function activeCasts(planId=selectedEncounter()?.id){
  try{return host?liveCastIds(planId).length:0}catch{return 0}
 }
 async function concealCasts(planId=selectedEncounter()?.id){
  const ids=liveCastIds(planId)
  if(!ids.length)return ''
  return changeCasts(ids,false)
 }
 async function batchDesk(message){
  if(!host||learning)return
  const id=epoch
  await castBatchPanel({work,plan:selectedEncounter()?.id||'@free',plans:sessionBook.encounters,
   dirty:dirty&&!offline,change:changeCasts,reopen:batchDesk,guard:()=>id===epoch&&host,
   records:async()=>casts().views(obr?await obr.scene.items.getItems():items)})
  if(typeof message==='string'&&id===epoch&&$('sheetBody').querySelector('.castBatches'))
   $('sheet').querySelector('.boothNotice').textContent=message
 }
 async function changeCasts(ids,restore){
  if(!host||learning||state.drill||playing||placing||resetBusy||boothBusy||reel||review||pending.size||rehearsal)
   throw Error('请等待同步并结束交锋、试演或 5v5 测试')
  if(dirty&&!offline)throw Error('请先核对并发布编队，再管理投放批次')
  const id=epoch,previous=state,edit=revision,wasDirty=dirty
  const current=()=>id===epoch&&host,guard=()=>current()&&state===previous&&edit===revision
  resetBusy=true;root.inert=true
  try{
   const message=await casts().set({obr,state,items,ids,restore,guard,current,stamp:saved,
    commit:async(next,scene,affected)=>{
     if(!guard())throw Error('现场已变化，请重新核对')
     state=next
     try{await publish()}catch(e){if(current()&&state===next){state=previous;dirty=wasDirty}throw e}
     if(!current())return
     items=offline?scene:scene.filter(visible)
     if(affected.has(inspected))inspected=''
     if(affected.has(targetPick))targetPick=''
     if(affected.has(chosen))chosen=''
     if(affected.has(lastSelected))lastSelected=''
     if(aimIds.some(x=>affected.has(x)))endArrow()
     undo=null;revision++;layerStamp=null
    }})
   if(current())note(message)
   return message
  }finally{
   if(current()){resetBusy=false;root.inert=false;render()}
  }
 }
 function castActor(actor,id=sessionBook.encounterId){
  if(!actor?.startsWith('@spawn:'))return actor
  let slots={}
  try{slots=JSON.parse(localStorage.getItem(castKey(id))||'{}')}catch{}
  let found=slots?.[actor]
  if(!token(found))try{found=casts().actor(id,actor,items)||found}catch{}
  if(!found||!token(found)||!unit(found))throw Error('本批怪物未投放或已离场，请核对遭遇名单')
  return found
 }
 async function placeMonsters(rows,shape,preview=false){
  if(!preview&&workspace!=='live')throw Error('请在表现层投放')
  const version=spawnVersion
  const stamp=epoch,plan=selectedEncounter(),available=()=>host&&!playing&&!resetBusy&&stamp===epoch&&!state.drill&&plan===selectedEncounter()
  if(placing||!available())throw Error('请先结束交锋或退出 5v5 测试')
  placing=true
  try{
   let center={x:910,y:260},gap=82
   if(obr){
    const vp=obr.viewport,[w,h,dpi,role]=await Promise.all([vp.getWidth(),vp.getHeight(),obr.scene.grid.getDpi(),obr.player.getRole()])
    if(role!=='GM')throw Error('仅主持人可投放')
    center=await vp.inverseTransformPoint({x:w/2,y:h/2});gap=dpi||150
   }
   if(!available()||!Number.isFinite(center?.x+center?.y))throw Error('请重新确认场景')
   // Same scale and image DPI as the clash arrows. Labels keep the original fallback footprint.
   const radius=(id,it)=>gap*Math.max(.425,(mapEndpoint(id,it)?.cells||0)/2)
   const radii=rows.map(m=>radius(m.art))
   const occupied=items.filter(t=>offline||t.layer==='CHARACTER').map(t=>({
    ...((offline&&unit(t.id)?.localPos)||t.position),radius:radius(t.id,t)
   })).filter(p=>Number.isFinite(p.x+p.y))
   if(version!==spawnVersion||!$('sheet').open)throw Error('投放窗口已变化，请重试')
   const slots=spawnNames(rows)
   const signature=JSON.stringify([shape,rows.map(m=>m.name),gap,radii])
   const pinned=spawnPreview
   if(pinned&&(pinned.signature!==signature||!spawnClear(pinned.positions,occupied,gap,radii))){
    throw Error('落点已被占用、棋子尺寸或名单变化，请重新预览')
   }
   const positions=pinned?.positions||spawnPositions(rows,shape,center,gap,occupied,radii),pieces=[],units=[]
   if(preview){
    const markers=positions.map((p,i)=>buildLabel().id(crypto.randomUUID()).position(p).layer('POINTER').locked(true).disableHit(true)
     .name('落点预览').plainText('◇ '+(i+1)).fontSize(Math.max(12,Math.round(gap*.23))).padding(6)
     .fillColor('#ffdfa2').backgroundColor('#201719').backgroundOpacity(.9).metadata({[spawnTag]:true}).build())
    const ids=markers.map(m=>m.id)
    await obr.scene.local.addItems(markers)
    if(version!==spawnVersion||!available()||!$('sheet').open){
     await obr.scene.local.deleteItems(ids);return
    }
    spawnPreview={positions,signature,ids}
    return '仅本机 · 落点已固定，平移地图后可重新预览'
   }
   const batch=crypto.randomUUID(),registry=casts()
   const metadata={[key+'/monster']:true,[registry.tag]:batch}
   for(const [i,m] of rows.entries()){
    const id=crypto.randomUUID(),name=slots[i].name
    const position=positions[i],art=token(m.art)
    if(obr){
     const builder=art?.type==='IMAGE'&&art.layer==='CHARACTER'&&art.image?.url&&art.grid?
      buildImage(art.image,art.grid).scale(art.scale||{x:1,y:1}):
      buildLabel().fontSize(Math.max(12,Math.round(gap*.17))).padding(8).fillColor('#ffdfa2').backgroundColor('#201719').backgroundOpacity(1)
     pieces.push(builder.id(id).position(position).layer('CHARACTER').name(name).plainText(name).metadata(metadata).build())
    }else pieces.push({id,name,index:(items.length+i)%6,position,metadata})
    units.push({id,side:1,mod:m.mod,skill:m.skill,fx:m.fx,durability:m.durability,target:'',row:'自动',...(offline?{localPos:position}:{})})
   }
   try{registry.register(batch,plan,pieces,slots)}catch{throw Error('未投放 · 无法保存批次，请检查本机存储')}
   if(obr)await obr.scene.items.addItems(pieces)
   clearSpawnPreview()
   if(!available())throw Error('现场变化，已投放的名牌可从棋子编队选择')
   items.push(...pieces.filter(p=>!token(p.id)));state.units.push(...units)
   clearTimeout(timer);$('live').checked=false;revision++;dirty=true;undo=null;chosen='';state.stamp=''
   let warning=''
   if(plan){
    const cast=Object.fromEntries(slots.map(({slot},i)=>[slot,units[i].id]))
    try{localStorage.setItem(castKey(plan.id),JSON.stringify(cast))}
    catch{warning=' · 绑定未保存，请检查存储';try{localStorage.removeItem(castKey(plan.id))}catch{}}
   }
   $('sheet').close();workspace='live';render();note('已加入乙方 '+units.length+' 枚 · 实时共享已关闭，请核对后发布编队'+warning)
  }finally{placing=false}
 }
 function paintLayers(){
  modes.hidden=!host||learning||!uid
  // Token motion must not tear down the focused controls or a Chinese IME composition.
  const records=!modes.hidden&&workspace==='log'?rulingState().logs.reverse():null
  const planForLayer=modes.hidden?null:selectedEncounter()
  const model=modes.hidden?null:records?[historyFilter,records,cueHistory]:
   workspace==='config'?[planForLayer,sessionBook.encounters?.length,sessionBook.packs,state.units.filter(u=>token(u.id)).length]:
   [planForLayer?.name,!!show,pauseRule(),pauseLabel(),armed,hold,!!review,!!resume]
  const stamp=reel?null:JSON.stringify([uid,modes.hidden,workspace,playing,!!show?.persist,model,planForLayer?.id,sessionBook.scriptBooks])
  if(stamp!==null&&layerStamp===stamp)return
  layerStamp=stamp
  modes.replaceChildren()
  for(const id of ['config','live','log'])root.classList.toggle('layer-'+id,!modes.hidden&&workspace===id)
  if(modes.hidden)return
  const group=cls=>{const div=document.createElement('div');div.className=cls;modes.append(div);return div}
  const nav=group('gmNav'),tools=group('gmActions')
  for(const [id,label] of [['config','配置'],['live','表现'],['log','记录']]){
   const b=act(label,()=>{if(cuePreview&&workspace!==id){climate();boothMessage='试演结束 · 已恢复现场'}resetTransport();workspace=id;padKeys=false;paintStudio();inspect()})
   b.setAttribute('aria-pressed',String(workspace===id));b.disabled=(playing||!!reel)&&id!=='live'
   if(id==='config'&&show?.persist){b.disabled=true;b.title='请先在表现层结束等待'}
   nav.append(b)
  }
  if(reel)reelButtons(group('reelTransport'))
  function add(label,run,disabled=false){const b=act(label,run);b.title=label;b.disabled=disabled;tools.append(b);return b}
  const scripts=scriptShelf(sessionBook),volume=scripts.find(s=>s.scenes.includes(planForLayer?.id))
  if(workspace==='config'){
   const plan=selectedEncounter(),pack=sessionBook.packs?.find(p=>p.key===(plan?.id||'@free'))
   const summary=document.createElement('div'),name=document.createElement('b'),meta=document.createElement('span')
   summary.className='prepSummary'
   name.textContent=plan?.name||'自由遭遇'
   meta.textContent=(plan?.steps.length||0)+' 步演出　/　'+(pack?.rows.reduce((n,r)=>n+r.count,0)||0)+' 枚怪物　/　'+state.units.filter(u=>token(u.id)).length+' 枚在场'
   const rubric=document.createElement('small')
   rubric.textContent=volume?volume.name+'　/　第 '+(volume.scenes.indexOf(plan.id)+1)+' 场':'备场手册　/　'+(plan?'已选遭遇':'待编排')
   summary.append(rubric,name,meta);tools.append(summary)
   const desk=document.createElement('div')
   desk.className='scriptTools'
   desk.append(act('导入剧本',openScript),act('单场遭遇包',packageDesk))
   tools.append(desk)
   if(scripts.length)summary.append(act('场次目录',()=>openScript('browse')))
   if(!sessionBook.encounters?.length){
    const demo=act('预览三步遭遇示例',()=>packageDesk(true))
    demo.title='查看占位布景和字幕，确认导入后才会保存'
    summary.append(demo)
   }
   function section(index,label){
    const head=document.createElement('h3'),num=document.createElement('span')
    num.textContent=index;head.append(num,label);tools.append(head)
   }
   section('01','遭遇与编队')
   add('切换遭遇',callPlan);add('遭遇编排',()=>editEncounter());add('编队',chooser)
   section('02','部署怪物')
   add('怪物库',()=>monsters('edit'));add('导入怪物',()=>monsters('import'));add('遭遇名单',()=>monsters('pack'));add('投放批次',batchDesk,playing)
   section('03','演出与干涉')
   add('导演台',()=>openDirector());add('时间轴',timelineDesk);add('快捷栏',bindKeys)
   add('阶段档案',()=>phaseDesk());add('暂停条件',pauseDesk);add('战役存档',archiveDesk)
   const agenda=group('prepAgenda')
   agenda.append(act('开场检查',readiness))
   for(const [i,step] of (plan?.steps||[]).entries()){
    const row=act('',()=>editEncounter(i))
    row.className='agendaTitle'
    const number=document.createElement('i'),title=document.createElement('b'),clock=document.createElement('small')
    number.textContent=String(i+1).padStart(2,'0')
    title.textContent=step.title
    clock.textContent=step.rehearseSeconds===0?'手动':step.rehearseSeconds?step.rehearseSeconds+' 秒':''
    row.append(number,title)
    if(step.flagged){const flag=document.createElement('strong');flag.textContent='复查';row.append(flag)}
    if(clock.textContent)row.append(clock)
    row.title='编辑第 '+(i+1)+' 步 · '+step.title;agenda.append(row)
   }
   if(!plan)agenda.append('从剧本导入，或在「遭遇编排」创建第一场。')
  }else if(workspace==='log'){
   add('本轮战报',()=>$('recap').click());add('战役存档',archiveDesk);add('个人记录',personal)
   const filters=group('gmNav historyNav'),search=group('historySearch'),log=group('gmHistory')
   const entries=records,pending=entries.filter(l=>l.pending>=0)
   const query=document.createElement('input'),count=document.createElement('span')
   query.type='search';query.placeholder='搜轮次、角色或演出';query.value=historyQuery
   query.setAttribute('aria-label','搜索记录');count.setAttribute('role','status')
   const clear=act('清空搜索',()=>{query.value='';filterRows();query.focus()})
   const texts=new Map()
   const save=act('导出筛选结果',()=>{
    const lines=Array.from(texts,([row,line])=>row.hidden?'':line).filter(Boolean)
    if(!host||!lines.length)return
    const kind={cues:'演出',all:'交锋',pending:'待裁'}[historyFilter]
    const head='外境 · 主持人记录 · '+kind+' · '+lines.length+' 条（最近在前）'
    const file=new Blob(['\ufeff',[head,...lines].join('\r\n')],{type:'text/plain;charset=utf-8'})
    const link=document.createElement('a')
    link.download='外境-'+kind+'-'+Date.now()+'.txt'
    link.href=URL.createObjectURL(file);link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),30000)
   })
   save.title='下载本栏匹配的记录为纯文本，包含主持人可见内容'
   search.append(query,clear,count)
   function appendLine(row,...parts){
    texts.set(row,parts.filter(Boolean).join('　').replace(/[\r\n]+/g,' '))
    log.append(row)
   }
   function filterRows(){
    historyQuery=query.value
    const terms=historyQuery.trim().toLowerCase().split(/\s+/)
    let hits=0
    for(const [row,line] of texts){
     const text=line.toLowerCase().replace(/\s/g,'')
     row.hidden=!terms.every(term=>text.includes(term))
     if(!row.hidden)hits++
    }
    count.hidden=!historyQuery.trim()
    count.textContent=hits?'匹配 '+hits+' 条':'本栏无匹配记录'
    clear.disabled=!historyQuery
    save.disabled=!hits;save.textContent='导出本栏 · '+hits+' 条'
   }
   query.oninput=filterRows
   for(const [id,label] of [['all','交锋 '+entries.length],['pending','待裁 '+pending.length],['cues','演出 '+cueHistory.length]]){
    const b=act(label,()=>{historyFilter=id;paintLayers()})
    b.setAttribute('aria-pressed',String(id===historyFilter));filters.append(b)
   }
   if(historyFilter==='cues'){
    log.append(cueHistory.length?'本次演出 · 仅主持人可见':'本次尚无演出记录')
    for(const event of cueHistory){
     const row=document.createElement('p'),time=document.createElement('span')
     time.textContent=event.time;row.append(time,event.name);appendLine(row,event.time,event.name)
    }
   }else{
    for(const l of historyFilter==='pending'?pending:entries){
     const p=document.createElement('p'),score=document.createElement('span')
     const target=l.pending>=0?l.pending:l.direct??(l.win===0?1:0)
     const b=act(l.label,()=>{historyPick={key:l.key,nonce:crypto.randomUUID()};inspect()})
     b.title='在战况定位 · '+l.label
     score.textContent=l.tot?.map((v,i)=>i===l.direct?'—':v).join(' ∶ ')||''
     const summary=l.pending>=0?'待裁 · '+l.names[target]+' 预伤 '+l.estimate[target].damage:l.win<0?'平局':l.names[l.win]+' 胜'
     p.append(b,score,summary);appendLine(p,l.label,score.textContent,summary)
    }
    if(!log.childElementCount)log.textContent=historyFilter==='pending'?'没有待裁定的交锋':'暂无正式交锋记录'
   }
   filterRows()
   modes.append(save)
  }else{
   const plan=selectedEncounter()
   if(scripts.length){
    const turn=act('场次目录',openScript)
    turn.className='scriptTurn';turn.disabled=playing||!!reel
    const label=document.createElement('span')
    label.textContent=volume?(volume.scenes.indexOf(plan.id)+1)+' / '+volume.scenes.length+'　'+plan.name:'选择已导入剧本'
    turn.prepend(label);turn.title=label.textContent
    turn.setAttribute('aria-label','场次目录')
    modes.insertBefore(turn,tools)
   }
   add(plan?'切换遭遇':'调用遭遇',callPlan,playing).title=plan?.name||'调用遭遇'
   add('调用怪物',()=>monsters('pack'),playing)
   add('投放批次',batchDesk,playing)
   add('线索册',()=>clues.open())
   if(volume)add('剧情走向',openChoices,playing)
   add(playing&&!review&&!resume?'暂停插演':'临时插演',special,!show)
   const rule=pauseRule(),b=add(rule?.type==='actor'?'指定单位':rule?.only?'限定暂停':pauseLabel(),pauseDesk);b.title=pauseLabel();b.classList.toggle('active',!!rule&&rule.type!=='off')
   add(armed?'取消预约':'下组复核',()=>command({op:'arm'}))
   if(playing)add(hold?'继续':'组后暂停',()=>$('hold').click(),!!review)
   else add('开场检查',readiness)
  }
 }

 const tactical=battleField({obr,curve,bar:guide,read:()=>({state,host,blocked:playing||remote}),token,title,act,box,field,note,publish,tag:key,own,controls,skills:id=>sessionBook.cards?.find(c=>c.id===sessionBook.links?.[id])?.skills||'',inspectId:()=>chosen||inspected,
 close:()=>$('sheet').close(),
 commit:(edit,moved)=>{if(moved)undo=null;edit?changed():render()},
 declareMove:submitOrder})
 async function submitOrder(p){
 if(p.kind==='防御')p.move='防御'
 if(host)return accept(p)
 if(!controls(unit(p.actor)))throw Error('未获得该棋子的控制权')
 if(!offline)await exchange.send(p)
 drafts.delete(p.actor);$('sheet').close();paintRole()
 note(offline?'已模拟提案':turns.receipt(exchange.sent.get(p.actor)))
 }
 let mapAim=null,resetBusy=false
 const resetFive=act('重置 5v5',()=>testFormation(false))
 const restoreFive=act('还原现场',()=>testFormation(true))
 resetFive.id='resetFive';restoreFive.id='restoreFive'
 resetFive.title='全桌测试 · 以当前视野为中心重排，保留角色与能力，清空战斗状态并补齐至每方五人'
 restoreFive.title='恢复第一次重置前的战局和位置，只移除本次测试补入的棋子'
 $('admin').append(resetFive,restoreFive)
 function syncTestButtons(){
  resetFive.hidden=!host||learning||offline&&!arena
  restoreFive.hidden=resetFive.hidden||!state.drill
  resetFive.disabled=restoreFive.disabled=playing||remote||boothBusy||resetBusy||!!reel
 }
 function clearBattleView(){
  clearTimeout(deselectTimer);clearTimeout(timer);orders.clear();endArrow()
  stage.announce?.();stage.report?.([]);stage.stop()
  focus=[];chosen=inspected=targetPick=lastSelected='';undo=null
  exchange.clear();drafts.clear();trials=[];clearTrial.hidden=true
  armed=false;hold=fast=false;boothMessage='';currentStep=totalSteps=0
  $('match').textContent='';dock.roll(null);paintTray(ctx,null,0)
 }
 async function testFormation(restore){
  if(!host||resetBusy||boothBusy||playing||remote||learning||reel)return
  const id=epoch,guard=()=>id===epoch&&host
  resetBusy=true;clearTimeout(timer);render()
  root.inert=true
  note(restore?'正在还原现场…':'正在重置 5v5…')
  try{
   await sending.catch(()=>{})
   if(!guard())return
   await fiveAside({obr,buildImage,buildLabel,key,uid,items,state,dirty,restore,guard,
    commit:async(next,all,backup)=>{
     const resetId=crypto.randomUUID(),previous=state,wasDirty=dirty
     // Restore an unpublished draft locally without sending it to other players.
     const privateDraft=backup?.dirty&&!offline
     const shared=privateDraft?(backup.shared||{units:[],log:[],round:0}):next
     state={...shared,resetId,cast:null}
     try{await publish()}catch(e){state=previous;dirty=wasDirty;throw e}
     if(!guard())return
     state={...next,resetId,cast:null};dirty=!!privateDraft
     clearBattleView()
     if(offline)items=all
     else{items=all.filter(visible);tactical.collect(all);obr.player.deselect(previous.units.map(u=>u.id)).catch(()=>{})}
     climate();mapResults()
     const last=state.log.at(-1)
     if(last)$('match').textContent=report(last)
    }})
   if(guard())note(restore?'已还原测试前的位置和战况'+(dirty?' · 本机草稿未发布':''):'5v5 已就位 · 每方三前两后 · 可还原现场')
  }catch(e){
   if(guard()){
    if(obr)try{const all=await obr.scene.items.getItems();if(guard())sceneItems(all)}catch{}
    if(guard())note('布阵未完成 · '+e.message)
   }
  }finally{
   if(id===epoch){resetBusy=false;root.inert=false;render()}
  }
 }
 function guideAim(next){
  const different=JSON.stringify(mapAim)!==JSON.stringify(next)
  mapAim=next
  if(different)updateBoard()
  const actor=unit(next?.actor)
  for(const row of root.querySelectorAll('.unit')){
   const target=unit(row.dataset.id)
   let badge=row.querySelector('.reach')
   row.classList.remove('eligible')
   if(!actor||!target||!next.range||actor.side===target.side){badge?.remove();continue}
   const x=tactical.check(actor,target,tactical.r.option(actor,next.move))
   if(!badge){badge=document.createElement('span');row.querySelector('.targetText').after(badge)}
   row.classList.toggle('eligible',!x.error)
   badge.className='reach'+(x.error?' blocked':'')
   badge.textContent='　'+(next.target===target.id?'已选 · ':'')+tactical.desc(x)
  }
 }
 const orders=mapOrders({obr,stage,tactical,read:()=>({units:state.units,host,blocked:playing||remote||root.hidden||resetBusy}),unit,title,token,own,note,submit:submitOrder,changed,highlight:hintArrow,endArrow,guideAim,
  pickTarget:id=>{mapSelect([id],true);obr?.player.select([id],true).catch(()=>{})}})
 const throwBar=document.createElement('div'),throwHint=document.createElement('small')
 throwBar.className='wj-throw-bar';throwBar.hidden=true
 $('settle').textContent=offline?'本机投掷':'正式投掷'
 $('practice').textContent='本机试掷'
 throwBar.append($('settle'),$('practice'),throwHint)
 guide.after(throwBar)
 let simple=true
 try{simple=localStorage.getItem('wm:guide')!=='full'}catch{}
 if(learning)simple=true
 const switchView=act('',()=>{
 simple=!simple
 try{localStorage.setItem('wm:guide',simple?'simple':'full')}catch{}
 drawGuide()
 })
 const catalogue=act('找工具',openCatalogue)
 catalogue.className='findTool';switchView.className='switchView'
 heading.querySelector('.wj-inline-tools').append(catalogue,switchView)
 if(offline&&!passengerDemo){let demo=act(learning?'退出练习':'跟做一次',()=>location.search=learning?'?team':'?team&learn');demo.className='learnEntry';heading.append(demo)}
 function openCatalogue(){
 const area=box('要做什么？')
 const groups=host?[
 ['team','带团准备',[['棋子编队','从地图分出两队','assign'],['怪物档案','存阶段、改头像、查伤害'],['乘客证','绑定人物和能力'],['历石存档','换图、备份与恢复']]],
 ['clash','处理交锋',[['声明行动','指定行动与目标','declare'],['交锋图','连线指定目标与顺序','order'],['战报','查看原骰与伤害','recap'],['回退','恢复上一轮前的编排','undoRound'],['保存编队',offline?'保留在本机':'同步给全桌','saveTeam']]],
 ['stage','现场演出',[['场景','地图标记与氛围','scenery'],['留声机','曲库与收听音量','openScore'],['导演台','编辑场次与字幕','directorDesk'],['时间轴','串联镜头、音乐与转场'],['印记与音效','换主题、播放音效'],['私密提词','只有本机可见','gmMemo']]],
 ['tools','个人设置',[['快捷栏','绑定常用操作'],['面板设置','调整左栏显示','workbench'],['我的能力','个人备忘','mine'],['双人模式','退出群战','backPair']]]
 ]:[
 ['team','我的角色',[['选择角色','绑定地图棋子','pickSelf'],['乘客证','记录秘仪、仪轨和资源'],['我的能力','个人备忘','mine'],['历石存档','导出或恢复角色卡']]],
 ['clash','本轮行动',[['交锋图','查看主持人共享的目标与顺序','readClashes'],['声明行动','提交给主持人','myTurn'],['战报','查看双方的原骰和伤害','recap'],['收听设置','开启音乐与环境声','openScore']]]
 ]
 const grid=document.createElement('div');grid.className='toolGrid'
 for(let [icon,title,rows] of groups){
 const h=document.createElement('h3');h.append(stationIcon(icon),title);grid.append(h)
 for(let [label,sub,id] of rows){
 const target=id?$(id):[...toolsBar.children].find(x=>x.textContent===label)
 if(!target||target.hidden&&id==='backPair')continue
 const b=act(label,()=>{$('sheet').close();target.click()})
 b.disabled=target.disabled
 let detail=document.createElement('small');detail.textContent=sub;b.append(detail);grid.append(b)
 }
 }
 area.append(grid)
 }
 let guideExpanded=false
 function drawGuide(){
 root.classList.toggle('simple',simple);switchView.textContent=simple?'全部功能':'简洁模式'
 guide.replaceChildren()
 const ready=state.units.filter(u=>token(u.id)),n=ordered().length,done=state.log.length
 const teams=ready.some(u=>u.side===0)&&ready.some(u=>u.side===1)
 let step=!teams?0:n||playing?2:done?3:1
 throwBar.hidden=!host||learning
 throwHint.textContent=playing?'投掷中 · '+currentStep+' / '+totalSteps:!teams?'先编队，再指定目标':!n?'先在交锋图指定目标':trials.length?'试掷仅在战况显示，正式投掷会重新掷骰':n+' 组待投 · 正式投掷将'+(offline?'保存结果':'公开结果')
 let mine=own()
 const hero=document.createElement('div');hero.className='routeHero wj-phase-strip';hero.hidden=!simple
 let index=document.createElement('small'),titleLine=document.createElement('strong'),tip=document.createElement('span')
 index.textContent=(host?'调度台':'乘客席')+'　/　'+(playing||done&&!n?'第 '+state.round+' 轮':'第 '+(state.round+1)+' 轮')+(offline?'　·　单机演练':'')
 if(host){
 titleLine.textContent=review?'等待复核':resume?'交锋暂停':playing?'交锋 '+currentStep+' / '+totalSteps:chosen?'选择 '+title(chosen)+' 的目标':trials.length?'试掷完成':!teams?'先把棋子分成两队':n?n+' 组交锋待结算':done?'本轮已结算':'指定第一组交锋'
 tip.textContent=review?'右栏点骰调整，或使用「原骰继续」。':playing?'可以在组后暂停，记录伤害或切换阶段。':chosen?'点击另一队的头像。再点自己可取消。':trials.length?'试掷只在本机显示，正式结算会重新掷骰。':!teams?'点「棋子编队」，将双方分别放入甲、乙两队。':n?'点地图棋子查看或更换行动，确认后再结算。':done?'在右侧「战况」记录伤害，或拖头像开始下一轮。':'点地图棋子选招，再点对方确认。也可从侧栏选招。'
 }else{
 titleLine.textContent=mine?title(mine.id):controlled().length?'选择已授权的棋子':'等待主持人分配棋子'
 tip.textContent=mine?'点能力或拖到目标头像，确认后才会发送。':controlled().length?'先选角色，再用乘客证记录能力。私人笔记仅保存在本机。':'可点棋子查看公开信息。主持人在「控制权」分配并发布后就能行动。'
 }
 if(mapAim&&!playing&&!remote){
  const a=mapAim
  index.textContent=(host?'调度台':'乘客席')+'　/　第 '+(state.round+1)+' 轮　·　'+a.move
  titleLine.textContent=title(a.actor)+(a.target?' → '+title(a.target):a.range?' · '+a.count+' 个可选目标':' · 防御')
  tip.textContent=a.error||(a.target?(host?'确认攻击后加入交锋队列。':'提交给主持人后等待采纳。'):!a.range?'本轮放弃攻击。':a.count?'点地图上亮起的敌人，棋子重叠时可点浮窗里的名字。':'没有可达目标。可重选招式，或在浮窗查看原因。')
  step=a.target?2:1
 }
 if(learning){
 const logged=state.log.some(l=>l.hits?.some(Boolean))
 const part=logged?4:done?3:n||playing?2:1
 index.textContent='练习　'+part+' / 4　 ·　不会写入战局'
 titleLine.textContent=logged?'完成 · 去战报查看这次交锋':done?'给受伤方记一笔伤害':playing?'看双方保留的两颗骰':n?'点亮起的「本机结算」':chosen?'再点另一队的头像':'点击甲方「落选者」的头像'
 tip.textContent=logged?'点「退出练习」返回原战局。':done?'在战况里选棋子，填写伤害，点「记入战报」。击倒由你决定。':n||playing?'骰子总分决定这次拼点胜负，伤害需要单独记录。':'两次点击就能指定目标，也可以拖动头像。'
 root.dataset.lesson=part
 const aside=root.querySelector('.inspector')
 if(aside){
 let tutorial=aside.querySelector('.lessonPath')
 if(!tutorial){tutorial=document.createElement('div');tutorial.className='lessonPath';aside.querySelector('.dockTitle').after(tutorial)}
 tutorial.replaceChildren()
 let cast=document.createElement('div');cast.className='lessonScene'
 let ids=chosen?[chosen,ready.find(u=>u.id!==chosen)?.id]:n?[ordered()[0].a.id,ordered()[0].b.id]:ready.map(u=>u.id)
 for(let [i,id] of ids.entries()){
 if(!token(id))continue
 if(i)cast.append(n||done?'→':'···')
 let person=act('',()=>choose(unit(id)));person.disabled=playing||!!done;person.className='side'+unit(id).side;person.append(photo(token(id)),title(id));cast.append(person)
 }
 tutorial.append(cast)
 for(let [i,text] of ['指定目标','拼点结算','记录伤害','查看战报'].entries()){
 let row=document.createElement('div');row.className=i+1<part?'passed':i+1===part?'present':''
 let icon=document.createElement('b');icon.textContent=i+1<part?'✓':String(i+1)
 row.append(icon,text);tutorial.append(row)
 }
 }

 if(done&&!logged)hero.append(act('去记伤害',()=>{let tab=root.querySelector('.sceneTabs [data-index="4"]');tab.click();tab.scrollIntoView({block:'center'})}))
 }
 hero.prepend(index,titleLine,tip);guide.append(hero)
 if(host&&!learning&&!mapAim&&simple){
  hero.classList.add('liveGuide')
  index.textContent='第 '+(playing||done&&!n?state.round:state.round+1)+' 轮'
  const hintButton=act('提示',()=>{
   guideExpanded=!guideExpanded
   tip.hidden=!guideExpanded
   hintButton.setAttribute('aria-expanded',String(guideExpanded))
  })
  hintButton.setAttribute('aria-expanded',String(guideExpanded))
  tip.hidden=!guideExpanded;hero.append(hintButton)
 }
 throwHint.hidden=!!(host&&simple&&!learning&&!playing&&!n&&!mapAim)
 const steps=document.createElement('nav');steps.className='routeSteps wj-seg-rail';steps.setAttribute('aria-label','交锋操作')
 const actions=[[0,'编队','assign','棋子编队'],[1,'交锋',host?'order':'readClashes','交锋图'],
  [2,'掷骰','settle',offline?'本机结算':'正式结算'],[3,'战报','recap','战报']]
 for(const [i,label,id,hint] of actions){
 if(!host&&(i===0||i===2))continue
 const action=act('',()=>$(id).click())
 segmentLabel(action,'0'+(i+1),label)
 action.title=hint
 action.setAttribute('aria-label',hint)
 const next=host&&simple&&i===step&&!playing&&(!learning||step===2||root.dataset.lesson==='4')
 if(next)action.classList.add('next','active')
 action.dataset.step=i
 action.disabled=i===3?!done:i===2?!n||playing:i===0&&playing
 steps.append(action)
 }
 guide.append(steps,throwBar)
 }

 function recordKey(l,i){return l.record||JSON.stringify([state.round,i,l.ids,l.pools])}
 function allResults(){return [...(state.past||[]),...state.log]}
 function resultNames(l){return l.ids.map((id,k)=>l.names?.[k]||title(id))}
 function report(l){
 const names=resultNames(l)
 let extra=l.ids.map((id,k)=>l.hits?.[k]?names[k]+' '+outcomeText(l.hits[k]):'').filter(Boolean)
 const prior=l.summary||('第 '+l.round+' 轮 · '+names.join(' / ')+'　'+(l.tot||[]).join(' ∶ '))
 return [prior,...extra].join('　')
 }
 function reportEntry(l,trial=false){
 const {ids,win,tot,pools,mods,broken,override,hits}=l
 const notes=ids.flatMap((id,i)=>hits?.[i]?[title(id)+' '+outcomeText(hits[i])]:[])
 if(l.direct!=null)notes.push('单向命中 · '+resultNames(l)[l.direct]+' 未对拼')
 if(l.estimate)l.estimate.forEach((hit,i)=>{if(hit&&!l.hits?.[i])notes.push(resultNames(l)[i]+' 预计受伤 '+hit.damage)})
 if(Array.isArray(l.arts)&&l.arts.length===2)notes.unshift(l.arts.map((art,i)=>title(ids[i])+' · '+(art?.label||'交锋')).join(' / '))
 return {names:resultNames(l),direct:l.direct,win,tot,pools,mods,broken,override,notes,trial,summary:(trial?'试掷 · ':'')+report(l)}
 }
 function blockRuling(){
 return playing&&!resume?'请在组后暂停或结算完成时裁定':dirty&&!offline?'请先发布编队，再同步战况':trials.length?'请先清除试掷，再裁定正式交锋':''
 }
 function rulingState(){
 const units=state.units.filter(u=>token(u.id)).map(u=>({id:u.id,label:(u.side?'乙':'甲')+' · '+title(u.id)+' · '+u.id.slice(-4),phase:u.phase,condition:u.condition,down:u.down,durability:u.durability,
  profiles:(sessionBook.profiles||[]).filter(p=>p.id===u.id).map(p=>[p.key,p.phase+(p.cue!==''&&p.cue!=null?' · 含演出':'')])}))
 const results=allResults()
 // A departed combatant can still be adjudicated, without rejoining the map.
 for(const l of results)l.ids.forEach((id,k)=>{
  if(!units.some(u=>u.id===id)&&(l.estimate?.[k]||l.hits?.[k]))units.push({id,gone:true,label:'离场 · '+resultNames(l)[k]+' · '+id.slice(-4)})
 })
 return {historyPick:workspace==='log'?historyPick:null,busy:boothBusy||resetBusy,resetId:state.resetId,playing,block:blockRuling(),pick:inspected,mapPick:lastSelected,units,
 logs:results.map(l=>{
  const index=l.index??state.log.indexOf(l),old=l.round!=null
  const names=resultNames(l)
  return {entry:old?null:reportEntry(l),key:recordKey(l,index),ids:l.ids,names,win:l.win,direct:l.direct,tot:l.tot,hits:l.hits,estimate:l.estimate,pending:turns.pending(l),old,
   label:'第 '+(l.round??state.round)+' 轮 · '+(index+1)+' 组　'+names.join(' / '),summary:report(l)}
 })}
 }
 async function adjudicate(b){
 let u=unit(b.subject),l=allResults().find(v=>recordKey(v,state.log.indexOf(v))===b.record),k=l?.ids.indexOf(b.subject),id=epoch
 if(!token(b.subject))u=null
 if(!u&&b.op!=='damage')throw Error('棋子不在场')
 if(b.op==='profile'){
  const p=sessionBook.profiles?.find(p=>p.id===u.id&&p.key===b.profile)
  if(!p)throw Error('请先选择此棋子的阶段档案')
  await applyPhase(p);return '已切换至 '+p.phase
 }
 if(b.op!=='status'&&(!l||k<0))throw Error('请选择正式交锋')
 if(b.op==='replay'){
 if(playing||!l.pools||!l.ids.every(token))throw Error('仅本轮可回放，请等待本组结束并确认双方在场')
 let e=reviewedRoll(l.pools,l.mods,l.broken,l.override)
 e.labels=l.ids.map(title);endArrow(false)
 e.direct=l.direct;stage.play({...castArt(l.ids),direct:l.direct,replay:true,arts:l.arts||castArt(l.ids).arts,ids:l.ids,pools:l.pools,mods:l.mods,broken:l.broken,override:l.override,labels:e.labels,dir:l.dir||'both',hits:l.hits||l.estimate,start:Date.now()})
 dock.roll(e);return '仅本机回放 · 沿用原骰'
 }
 if(blockRuling())throw Error(blockRuling())
 let before={...u},old=l?.hits
 if(b.op==='status'){
 u.phase=b.phase.slice(0,22);u.condition=b.condition.slice(0,56);u.down=!!b.down
 u.durability=(b.durability??u.durability??'').slice(0,36)
 }else{
 if(!b.damage&&!b.knock)throw Error('请填写实际伤害，零伤害填 0，稍后再记可点「暂缓」')
 if(b.damage!==''&&!/^\d+(?:\.\d+)?$/.test(b.damage))throw Error('请填写非负伤害值，或留空表示未定')
 if(b.deduct){
  if(!u||old?.[k])throw Error('此项已裁定或目标已离场，未重复扣血')
  if((u.durability||'').trim()!==b.durability)throw Error('耐久已变化，请核对再提交')
  const next=spendDurability(u.durability,Number(b.damage))
  if(next==null||!b.damage)throw Error('需要有效血条与整数伤害')
  u.durability=next
 }
 l.hits=old?old.slice():[null,null]
 l.hits[k]={damage:b.damage,down:!!b.knock}
 if(b.knock&&u)u.down=true
 }
 let wasDirty=dirty
 try{await publish()}catch(err){
 if(id===epoch){if(u)for(let field of ['phase','condition','down','durability'])u[field]=before[field];if(l)l.hits=old;dirty=wasDirty;render()}
 throw err
 }
 if(id!==epoch)return ''
 if(b.op==='damage'&&!learning&&!state.drill)try{keepHit(l,k)}catch{note('本机履历保存失败')}
 render()
 if(state.log.length)$('match').textContent=report(state.log.at(-1))
 return offline?'战况已保存在本机':'已同步战况与战报'
 }
 function selectedEncounter(){
  return sessionBook.encounters?.find(p=>p.id===sessionBook.encounterId)
 }
 function readiness(){
  const {area,button,status}=work('开场检查 · 仅主持人')
  area.dataset.private='true'
  const plan=selectedEncounter(),pack=sessionBook.packs?.find(p=>p.key===(plan?.id||'@free'))
  const units=state.units.filter(u=>token(u.id)),count=pack?.rows.reduce((n,v)=>n+v.count,0)||0
  const summary=document.createElement('p')
  summary.textContent=[plan?.name||'自由遭遇',(plan?.steps.length||0)+' 步','在场 '+units.length+' 枚','预设怪物 '+count+' 枚'].join(' · ')
  area.append(summary)
  let errors=0,warnings=0
  function issue(level,message,label,fix){
   if(level==='错误')errors++;else warnings++
   const row=document.createElement('div'),msg=document.createElement('span')
   row.className='readyIssue';msg.textContent=level+' · '+message
   row.append(msg,button(label,()=>{fix()}));area.append(row)
  }
  plan?.steps.forEach((step,i)=>{
   if(step.flagged)issue('提示','第 '+(i+1)+' 步 '+step.title+' · 待复查','复查该步',()=>editEncounter(i))
   try{resolveStep(step)}catch(e){
    issue('错误','第 '+(i+1)+' 步 '+step.title+' · '+e.message,'编辑该步',()=>editEncounter(i))
   }
  })
  for(const row of pack?.rows||[]){
   const m=sessionBook.monsters?.find(v=>v.name===row.name),t=token(m?.art)
   if(!m)issue('错误',row.name+' · 模板缺失','导入怪物',()=>monsters('import'))
   else if(m.art&&!(t?.type==='IMAGE'&&t.layer==='CHARACTER'&&t.image?.url&&t.grid))
    issue('提示',row.name+' · 原图已离场，投放将改用名牌','怪物库',()=>monsters('edit'))
  }
  const rule=pauseRule()
  if(pauseTarget(rule)&&!units.some(u=>u.id===pauseActor(pauseTarget(rule))))
   issue('提示','暂停条件指定的单位不在场','修改条件',pauseDesk)
  if(state.units.length!==units.length)issue('提示','部分编队棋子已离场','检查编队',chooser)
  if(dirty&&!offline)issue('提示','编队仍是本机草稿，执行步骤前需发布','返回表现',()=>{if(cuePreview)climate();workspace='live';$('sheet').close();render()})
  if(proposals.length||turnSummary().invalid.length)issue('提示','有待处理提案或无效行动','本轮核对',()=>preflight(false))
  status.textContent=errors||warnings?errors+' 处错误 · '+warnings+' 条提示':'检查通过 · 未发现失效引用'
  area.append(button('重新检查',()=>{readiness()}))
 }
 function editEncounter(startIndex=0){
  if(show?.persist)return note('请先在表现层结束等待')
  let stages=[]
  try{stages=JSON.parse(localStorage.getItem(key+'/private/'+uid+'/stages')||'[]')}catch{}
  encounterEditor({work,control,field,cueCard,book:sessionBook,draftPrefix:scope+'/encounter-draft/',units:optionList(state.units.filter(u=>token(u.id))),
   maps:fronts?.choices()||[],stages,slots:library().slots,external:library().external,motifs,startIndex,initial:sessionBook.encounterId,
   save:(encounters,encounterId,copyFrom)=>{
    const packs=(sessionBook.packs||[]).filter(p=>p.key==='@free'||encounters.some(e=>e.id===p.key))
    const original=copyFrom&&packs.find(p=>p.key===copyFrom)
    if(original)packs.push({...structuredClone(original),key:encounterId})
    const pauseRules=Object.fromEntries(Object.entries(sessionBook.pauseRules||{}).filter(([id])=>id==='@free'||encounters.some(e=>e.id===id)))
    if(copyFrom&&pauseRules[copyFrom])pauseRules[encounterId]={...pauseRules[copyFrom]}
    const scriptBooks=scriptShelf({...sessionBook,encounters})
    persistBook({...sessionBook,encounters,encounterId,packs,pauseRules,scriptBooks})
    return sessionBook
   },
   inspect,resolve:resolveStep})
 }
 function resolveStep(step,planId=sessionBook.encounterId,previewRoster=false){
  if(!step)throw Error('请重新选择遭遇步骤')
  let standIn=''
  if(!step.actor&&step.cue?.actor)step={...step,actor:step.cue.actor}
  if(step.actor?.startsWith('@spawn:')){
   const option=castOptions(sessionBook.packs?.find(p=>p.key===planId)).find(([id])=>id===step.actor)
   if(!option)throw Error('本批怪物已从名单移除，请重新指定主角')
   try{step={...step,actor:castActor(step.actor,planId)}}catch(error){
    if(!previewRoster)throw error
    standIn='占位 · '+option[1].replace('本批 · ','')
    step={...step,actor:''}
   }
  }
  if(step.motif&&!motifs.includes(step.motif))throw Error('命中特效不可用')
  const p=step.profile?sessionBook.profiles?.find(v=>v.key===step.profile&&v.id===step.actor):null
  if(step.profile&&!p)throw Error('阶段档案失效，请重新绑定')
  if(p?.face&&!token(p.face))throw Error('阶段头像已离场')
  if(step.actor&&(!token(step.actor)||!unit(step.actor)))throw Error('主角未编队或已离场')
  const s=step.cue,live=manualBase(),keep=!s||s.stage
  const actor=standIn?'':step.actor||s?.actor||''
  if(actor&&!token(actor))throw Error('登场棋子已离场')
  const front=skyConfig(s?s.front:live.front)
  if(front&&!front.screen&&(!fronts||!fronts.choices().some(([id])=>id===front.map)))throw Error('天气地图已失效，请重新绑定')
  const source=s?.link?library().external.find(v=>v.url===s.link):null
  if(s?.link&&!source)throw Error('曲库中缺少该曲目')
  if(!keep&&!source&&s.slot>=0&&!stationCues[s.slot])throw Error('曲目不可用')
  const data={actor,front,source,preset:s?s.preset:live.preset,layers:s?s.layers:live.layers,bed:keep?live.bed:s.bed,slot:keep?-1:s.slot,
   caption:step.caption||s?.caption||'',effect:step.fx||s?.effect||'',signature:step.motif||''}
  return {data,keep,p,standIn}
 }
 // 本标签页的主持人游标，绝不以恢复为由重新发布阶段、音频或字幕。
 function logPerformance(kind,name){
  if(!host)return
  cueHistory.unshift({time:new Date().toLocaleTimeString(),name:'第 '+state.round+' 轮 · '+kind+(name?' · '+name:'')})
  cueHistory.length=Math.min(100,cueHistory.length)
  savePlayhead()
  if(workspace==='log')paintLayers()
 }
 function captureCursor(){
  return {plan:JSON.stringify(cuePlan),index:cueIndex,retry:cueRetry,last:cueLast}
 }
 function storedCursor(plan){
  const v=plan&&playheads.get(plan.id)
  if(v&&v.plan===JSON.stringify(plan)&&Number.isInteger(v.index)&&v.index>=0&&v.index<=plan.steps.length)return v
 }
 function setCursor(plan){
  const saved=storedCursor(plan)
  cuePlan=plan;cueIndex=saved?.index||0;cueLast=String(saved?.last||'')
  cueRetry=saved?.retry?.index===cueIndex&&plan?.steps[cueIndex]?saved.retry:null
  cueVersion++
 }
 function savePlayhead(){
  if(!host||!scope||!obr)return
  try{
   const key=scope+'/playhead'
   if(!show||cuePlan!==selectedEncounter())sessionStorage.removeItem(key)
   else{
    if(cuePlan)playheads.set(cuePlan.id,captureCursor())
    const cursors=(sessionBook.encounters||[]).filter(p=>storedCursor(p)).map(p=>[p.id,playheads.get(p.id)])
    sessionStorage.setItem(key,JSON.stringify({show:show.id,cursors,history:cueHistory}))
   }
  }catch{}
 }
 function restorePlayhead(){
  if(!host||!scope||!show)return
  const plan=selectedEncounter()
  let v
  try{v=JSON.parse(sessionStorage.getItem(scope+'/playhead'))}catch{return}
  if(v?.show!==show.id)return
  if(Array.isArray(v.cursors)){
   for(const entry of v.cursors)if(Array.isArray(entry)&&typeof entry[0]==='string')playheads.set(entry[0],entry[1])
  }else if(plan&&v.plan)playheads.set(plan.id,v)
  setCursor(plan)
  if(Array.isArray(v.history))cueHistory=v.history.filter(e=>typeof e?.time==='string'&&typeof e.name==='string').slice(0,100)
  paintStudio();inspect()
 }
 function cueSummary(plan){
  const step=plan.steps[cueIndex]
  if(!step)return null
  try{
   const {data,p,keep}=resolveStep(step,plan.id)
   const who=p?.alias||(data.actor?title(data.actor):'全场')
   const song=keep?'沿用配乐':data.source?.title||stationCues[data.slot]?.[0]||'停止配乐'
   const lines=[
    '主角　'+who,
    p&&(cueRetry?'已发布阶段　':'切换阶段　')+p.phase,
    '布景　'+(step.cue?data.preset:'沿用现场')+(data.front?' · '+data.front.kind:''),
    '声音　'+song+(keep?'':' · '+(soundscapes[data.bed]||'无环境声')),
    data.effect&&'登场　'+data.effect,
    data.signature&&'命中　'+data.signature,
    data.caption&&'公开字幕　'+data.caption,
    plan.steps[cueIndex+1]&&'随后　'+plan.steps[cueIndex+1].title
   ].filter(Boolean)
   return {title:[who,p&&!cueRetry?p.phase:'',data.caption?'有字幕':''].filter(Boolean).join(' · '),text:lines.join('\n')}
  }catch(e){return {error:e.message}}
 }
 function cueState(plan){
  if(cuePlan!==plan){
   if(cuePreview)climate()
   if(cuePlan&&show)playheads.set(cuePlan.id,captureCursor())
   setCursor(plan)
  }
  if(!plan)return null
  const current=plan.steps[rehearsal?.index??cueIndex]
  return {id:plan.id,name:plan.name,steps:plan.steps.map(s=>(s.flagged?'⚑ ':'')+(workspace==='config'?timedStepTitle(s):s.title)),index:cueIndex,version:cueVersion,
   ...playDetails(plan,current),memo:current?.memo||'',flagged:!!current?.flagged,
   rehearsal:rehearsal&&{index:rehearsal.index,paused:rehearsal.paused,manual:rehearsal.manual,until:rehearsal.until,caption:rehearsal.caption},summary:rehearsal?null:cueSummary(plan),last:cueLast,preview:cuePreview,retry:cueRetry?.index===cueIndex}
 }
 function rehearsePlan(plan,options){
  const seconds=[1,3,6,10].includes(options.seconds)?options.seconds:3
  if(workspace!=='config'||playing||reel||!plan?.steps.length)throw Error('请在配置层选好遭遇，并先结束交锋或时间轴')
  const stamp=epoch
  const base=manualBase()
  function next(i,paused=false,automatic=true){
   if(stamp!==epoch)return
   climate()
   if(!host||root.hidden||workspace!=='config'||plan!==selectedEncounter()||playing||reel||i>=plan.steps.length){
    boothMessage='整场试演已结束 · 已恢复现场';inspect();return
   }
   const step=plan.steps[i]
   const checkpoint=automatic&&options.stopFlagged===true&&step.flagged
   const manual=step.rehearseSeconds===0||!!step.hold
   const duration=step.rehearseSeconds||seconds
   if(checkpoint||manual)paused=true
   try{
    const {data,p,standIn}=resolveStep(step,plan.id,true)
    if(!step.cue){
     const previous=plan.steps.slice(0,i).reverse().find(s=>s.cue)?.cue||base
     Object.assign(data,{front:skyConfig(previous.front),preset:previous.preset,layers:previous.layers})
    }
    clearTimeout(rehearsalTimer)
    stage.climate({layers:data.layers||villagePresets[data.preset]||[0,0,0,0],speed:1,front:data.front,
     show:{...data,persist:paused||manual,span:duration*1000,effect:data.effect||data.signature,start:Date.now(),name:standIn||p?.alias||(data.actor?title(data.actor):'')}})
    cuePreview=(i+1)+' / '+plan.steps.length+'　'+step.title+(standIn?' · '+standIn:'')
    rehearsal={index:i,paused,next,manual,caption:data.caption,until:paused?0:Date.now()+duration*1000}
    boothMessage=manual?(checkpoint?'待复查 · ':'')+'手动推进 · 仅本机画面':checkpoint?'待复查 · 已停步，确认后点「继续试演」':paused?'已停步 · 左右回看，继续时从本步重播':'整场试演 · 本步 '+duration+' 秒 · 选步会暂停'
    if(!paused)rehearsalTimer=setTimeout(()=>next(i+1),duration*1000)
   }catch(e){climate();boothMessage='试演中止 · 第 '+(i+1)+' 步 · '+e.message}
   inspect()
  }
  next(0)
 }
 async function runEncounter(b){
  const plan=selectedEncounter()
  if(!plan||plan.id!==b.encounter||plan!==cuePlan||b.cueVersion!==cueVersion)throw Error('方案已变化，请重新选择遭遇')
  const n=Number(b.step)
  if(!Number.isInteger(n)||!plan.steps[n])throw Error('请重新选择步骤')
  if(show?.persist&&b.op!=='releaseLine')throw Error('请先结束等待')
  if(b.op==='releaseLine'){
   if(!show?.persist||n!==cueIndex)throw Error('等待状态已变化')
   const matched=plan.steps[n].hold&&show.caption===(plan.steps[n].caption||plan.steps[n].cue?.caption||'')
   await perform(manualBase(),true,false,false,true)
   if(matched)cueIndex++
   cueVersion++;savePlayhead()
   return '已结束等待 · 下一步尚未播出'
  }
  if(b.op==='pickStep'){
   if(cueRetry)return '请先补播演出或跳过补播'
   const wasPreviewing=!!cuePreview
   if(wasPreviewing)climate()
   cueIndex=n;cueVersion++;savePlayhead()
   return wasPreviewing?'已退出试演 · 待播 '+plan.steps[n].title:''
  }
  if(b.op==='skipRetry'){
   if(cueRetry?.index!==n)throw Error('当前没有待补播的步骤')
   if(cuePreview)climate()
   cueRetry=null;cueIndex=n+1;cueVersion++;logPerformance('跳过补播',plan.name+' · '+plan.steps[n].title)
   return '已跳过演出，保留已发布阶段'
  }
  if(n!==cueIndex)throw Error('待播步骤已变化，请核对后再执行')
  const step=plan.steps[n],{data,keep,p,standIn}=resolveStep(step,plan.id,b.op==='previewStep')
  if(b.op==='previewStep'){
   if(playing)throw Error('请等待交锋结束')
   climate()
   stage.climate({layers:data.layers||villagePresets[data.preset]||[0,0,0,0],speed:1,front:data.front,
    show:{...data,effect:data.effect||data.signature,start:Date.now(),name:standIn||p?.alias||(data.actor?title(data.actor):'')}})
   previewFor(step.title+(standIn?' · '+standIn:''),6000,'试演结束 · 已恢复现场')
   return '本机试演 · 仅画面，6 秒后恢复'
  }
  if(!show)throw Error('请先开始演出或开战')
  const missing=storyContext(sessionBook,plan).label(plan)
  if(missing)throw Error('前置未满足 · '+missing+'，请打开剧情走向')
  if(step.flagged&&!cueRetry){
   if(b.op!=='confirmStep'||confirmCue!==cueVersion){
    confirmCue=cueVersion
    return '待复查 · 请核对提词与公开字幕'
   }
  }
  if(b.op==='playGroup'&&(!validTransport()||!step.group))throw Error('请先返回表现层，核对白组')
  confirmCue=-1
  if(step.hold)data.persist=true
  if(step.seconds||b.op==='playGroup')data.span=durationOf(step)
  if(blockRuling())throw Error(blockRuling())
  const version=epoch
  const retry=cueRetry?.index===n
  if(retry){
   if(!p||p.id!==cueRetry.actor||unit(p.id)?.phase!==cueRetry.phase||p.key!==cueRetry.key)
    throw Error('阶段或棋子已变化，请先检查遭遇并重新保存编排')
  }else if(p){
   if(cueRetry)throw Error('上一阶段尚未完成，请先补播或取消补播')
   await applyPhase({...p,cue:''})
  }
  if(version!==epoch||!show)throw Error('战斗已结束或地图已切换')
  try{await perform(data,keep,!!step.cue)}catch(e){
   if(p&&epoch===version&&show&&plan===selectedEncounter()){
    cueRetry={index:n,actor:p.id,key:p.key,phase:p.phase}
    cueVersion++;savePlayhead()
   }
   throw Error((p?'阶段已更新，演出未完成 · 核对后仅补播演出 · ':'')+e.message)
  }
  if(epoch!==version)return ''
  if(retry)cueRetry=null
  cueLast=step.title
  cueIndex=step.hold?n:n+1;cueVersion++
  if(b.op==='playGroup')queueNext(plan,n)
  logPerformance(retry?'补播':'遭遇',plan.name+' · '+step.title)
  return step.hold?'等待回应 · 字幕保留，结束等待后再推进':plan.name+' · 已执行 '+step.title
 }
 function boothState(){
 const plan=selectedEncounter()
 const encounter=cueState(plan)
 let {slots,external}=library(),m=music.current()
 return {workspace:learning?null:workspace,encounter,battle:!!show,story:!!show?.story,hold,pausedGroup:!!resume,mapPick:lastSelected,base:manualBase(),maps:fronts?.choices()||[],native:!!fronts,front:show?.front,ruling:rulingState(),slots:slots.map((s,j)=>({key:String(j),name:s.name,detail:[s.preset,s.front?.kind,s.effect,s.link?external.find(v=>v.url===s.link)?.title||'曲目已移除':stationCues[s.slot]?.[0]||'无音乐',soundscapes[s.bed],s.actor&&token(s.actor)?title(s.actor):'',s.caption].filter(Boolean).join(' · ')})),
 songs:[...stationCues.map(([name],i)=>[String(i),name]),...external.map((v,i)=>['web'+i,'外链 · '+v.title])],
 reply:boothReply,review,arm:armed,pick:inspected,busy:boothBusy,message:boothMessage,paused:m.paused,label:[show?.preset||state.weather?.preset||'常态',show?.front?.kind,m.title,show?.bed?soundscapes[show.bed]:''].filter(Boolean).join(' / ')}
 }
 function manualBase(){
 return {lead:show?.lead,signature:show?.signature,front:show?.front||null,preset:show?.preset||state.weather?.preset||'无动效',layers:show?.layers||state.weather?.layers,bed:show?.bed||0,slot:-1,caption:'',actor:''}
 }
 async function command(b){
 if(b.op==='localRole'&&!host&&!resetBusy){render();return}
 if(!host||root.hidden||resetBusy)return
 const {op}=b
 if(op==='stopGroup'){stopGroup();boothReply=b.request;boothMessage='连播已停 · 保留待播位置';inspect();return}
 if(op!=='playGroup')stopGroup()
 if(op!=='confirmStep')confirmCue=-1
 if(workspace!=='live'&&stageBroadcastOps.has(op)){
  boothMessage='请到表现层操作全桌演出';boothReply=b.request;inspect();return
 }
 if(op==='pauseGroup'||op==='skipGroup'){
  if(playing)$(op==='pauseGroup'?'hold':'skipFilm').click()
  boothReply=b.request;inspect();return
 }
 if(op==='arm'){boothReply=b.request;armed=!armed;note(armed?'下一组等待复核':'已取消下一组复核');paintStudio();inspect();return}
 if(['break','undo','confirm','mode','delta','extra','override','step','interrupt'].includes(op)){
 if(!review||review.nonce!==b.nonce)return
 if(op==='break'){
 let n=Number(b.die);if(!Number.isInteger(n)||n<0||n>5)return
 let i=Math.floor(n/3),j=n%3,mode=review.mode
 if(mode==='lock')review.locked=review.locked.includes(n)?review.locked.filter(x=>x!==n):[...review.locked,n]
 else if(!review.locked.includes(n)){
 if(mode==='break')review.broken[i]=review.broken[i]===j?-1:j
 else if(mode==='roll')review.pools[i][j]=trayRoll().pools[i][j]
 else if(/^[1-6]$/.test(mode))review.pools[i][j]=+mode
 }
 }
 let v=Number(b.value)
 if(op==='mode')review.mode=b.value
 if(op==='delta'&&[0,1,2,3].includes(v)){let j=v>>1;review.mods[j]=Math.max(-99,Math.min(99,review.mods[j]+(v%2?1:-1)))}
 if(op==='step')review.step=(review.step+1)%3
 if(op==='override')review.override=v===-2?null:v
 if(op==='extra'&&[0,1].includes(v))review.extra[v]=review.extra[v]?0:trayRoll().pools[v][0]
 if(op==='interrupt'){review.cancel=true;proceed?.()}
 boothReply=b.request;if(op==='undo')Object.assign(review,structuredClone(review.initial))
 if(op==='confirm')proceed?.()
 inspect();return
 }
 if(boothBusy)return
 let version=epoch
 boothBusy=true;boothMessage='正在切换…';inspect()
 try{
 if(['status','damage','replay','profile'].includes(op)){boothMessage=await adjudicate(b);return}
 let {slots,external}=library(),s=slots[Number(b.slot)],link=String(b.song).startsWith('web')?external[Number(b.song.slice(3))]:null,base=manualBase()
 if(op==='cancelStep'){boothMessage='已取消 · 未播出';return}
 if(op==='choices'){openChoices();boothMessage='在左栏核对去向';return}
 if(op==='sendClue'){
  const plan=selectedEncounter()
  if(!plan||plan.id!==b.encounter||cueVersion!==b.cueVersion)throw Error('请核对当前场次')
  if(storyContext(sessionBook,plan).missing(plan).length)throw Error('请先核对剧情走向')
  const clue=plan.steps[rehearsal?.index??cueIndex]?.clue
  if(!clue)throw Error('本步没有线索')
  clues.open(clue);boothMessage='在左栏选择收件人';return
 }
 if(op==='editEncounter'){editEncounter();boothMessage='已打开遭遇编排';return}
 if(op==='rehearsePlan'){
  const plan=selectedEncounter()
  if(plan?.id!==b.encounter||cueVersion!==b.cueVersion)throw Error('请重新选择遭遇')
  rehearsePlan(plan,b);return
 }
 if(op==='seekRehearsal'||op==='toggleRehearsal'){
  const n=Number(b.step),plan=selectedEncounter()
  if(!rehearsal||!plan||workspace!=='config'||plan.id!==b.encounter||cueVersion!==b.cueVersion||!Number.isInteger(n)||!plan.steps[n])throw Error('试演已变化，请重新试演')
  if(op==='toggleRehearsal'&&n!==rehearsal.index)throw Error('试演已换步，请核对当前画面')
  if(op==='toggleRehearsal'&&rehearsal.manual)rehearsal.next(n+1)
  else rehearsal.next(n,op==='seekRehearsal'||!rehearsal.paused,false)
  return
 }
 if(op==='stopStepPreview'){climate();boothMessage='已返回现场';return}
 if(rehearsal&&['pickStep','previewStep','playStep'].includes(op))throw Error('请先返回现场')
 if(reel&&!reel.paused&&op==='playStep')throw Error('请先暂停剧目，再执行遭遇步骤')
 if(['pickStep','skipRetry','playStep','playGroup','confirmStep','releaseLine','previewStep'].includes(op)){boothMessage=await runEncounter(b);return}
 if(op==='beginBattle'||op==='beginStory'){
  if(playing||reel||show?.persist)throw Error('请先结束本轮或等待')
  await openBattle(op==='beginStory')
  boothMessage=op==='beginStory'?'演出中 · 未启动交锋':'战斗中 · 可布景或播放场次';return
 }
 if(['scene','fire','bed','fx','intro','embers','clear'].includes(op)&&!show)throw Error('请先开战，备场可使用本机试演')
 if(op==='previewCast'){
  if(cuePreview)climate()
  if(b.actor&&!token(b.actor))throw Error('起点已离场')
  if(!b.actor&&!b.caption&&!b.fx)throw Error('请指定登场棋子或填写字幕')
  const live=manualBase()
  stage.climate({layers:live.layers||villagePresets[live.preset]||[0,0,0,0],speed:1,front:live.front?.screen?live.front:null,
   show:{actor:b.actor,name:b.actor?title(b.actor):'',caption:b.caption,effect:b.fx,onlyEffect:!!b.fx,start:Date.now()}})
  boothMessage='排练中 · 仅主持人可见'
  previewFor(b.fx?'临时特效':'角色登场',b.fx?1900:7600,'排练结束')
  return
 }
 if(op==='previewStage'||op==='stopPreview'){
  climate()
  if(op==='stopPreview'){boothMessage='本机已恢复现场';return}
  const front=skyConfig(b.front)
  fronts?.set(null)
  stage.climate({layers:b.layers,speed:1,front:front?{...front,screen:true,official:false}:null})
  boothMessage='本机试演 · 天气为示意，6 秒后恢复'
  previewFor('布景与天气',6000,'本机已恢复现场')
  return
 }
 if(op==='locate'){
  if(!token(b.actor))throw Error('请先选择起点棋子')
  const p=token(b.actor).position
  if(obr)await obr.viewport.animateToBounds({min:{x:p.x-480,y:p.y-480},max:{x:p.x+480,y:p.y+480},center:p,width:960,height:960})
  inspected=b.actor;markFocus([b.actor])
  boothMessage='已定位 '+title(b.actor);return
 }
 if(op==='embers'){
  const packet=emberPacket(b.mode,token(b.actor)?.position,token(b.target)?.position)
  if(!obr)throw Error('Embers 需要在猫头鹰房间中启用')
  if(await obr.player.getRole()!=='GM'||version!==epoch)throw Error('请检查主持人权限')
  await obr.broadcast.sendMessage('eu.armindo.embers/effects',packet,{destination:'ALL'})
  boothMessage='已发出 '+b.mode+' · Embers 无播放回执';return
 }
 if(op==='edit'){openDirector(Number(b.slot));boothMessage='已打开场次编辑';return}
 if(op==='mix'){music.open();boothMessage='已打开留声机';return}
 if(op==='end')await perform(null)
 else if(op==='fire'){
 if(!s)throw Error('请重新选择场次')
 let source=s.link?external.find(x=>x.url===s.link):null
 if(s.link&&!source)throw Error('该外链已从曲库移除')
 await perform({effect:s.effect||"",preset:s.preset,layers:s.layers,front:s.front,slot:s.slot,bed:s.bed,caption:s.caption,actor:s.actor,source})
 }else if(op==='store'){
 let name='手动 '+(slots.length+1)+' · '+b.preset
 slots.push({name,effect:b.effect||'',preset:b.preset,layers:b.layers,front:skyConfig(b.front),slot:link?-1:Number(b.song),link:link?.url||'',bed:b.bed,actor:b.actor,caption:b.caption,memo:''})
 localStorage.setItem('wm:cue-sheet/'+uid,JSON.stringify(slots));boothMessage='已另存　'+name;return
 }else if(['song','pause','stop'].includes(op)){
 await music.manual(op,b.song,link)
 }else{
 if(op==='scene'){base.preset=b.preset;base.layers=b.layers;base.front=skyConfig(b.front)}
 else if(op==='clear'){base.preset='无动效';base.front=null;base.layers=[0,0,0,0]}
 else if(op==='bed'){base.bed=b.bed}
 else if(op==='intro'){base.caption=b.caption;base.actor=b.actor;if(!base.caption&&!base.actor)throw Error('请选择登场人物或填写字幕')}
 else if(op==='fx'){base.effect=b.fx;base.onlyEffect=true;base.actor=b.actor}
 else return
 await perform(base,true,['scene','clear'].includes(op))
 }
 if(version===epoch&&op!=='end'){
  const action={fire:'场次',song:'播放配乐',pause:'切换配乐暂停',stop:'停止配乐',scene:'布景',clear:'清景',bed:'环境声',intro:'登场',fx:'特效'}
  logPerformance(action[op],({fire:s?.name,scene:b.preset,bed:soundscapes[base.bed],intro:b.caption,fx:b.fx})[op])
 }
 boothMessage=op==='end'?'已收场 · 保留战况':offline?'已应用 · 单机':'已发送至当前场景'
 }catch(e){boothMessage=e.message||'操作失败，请检查连接'}
 finally{if(version===epoch){boothReply=b.request;boothBusy=false;inspect()}}
 }
 function reviewOnce(e,reason,dir){
 pauseReel();armed=false
 let initial={step:0,mode:'break',locked:[],extra:[0,0],mods:e.mods,pools:e.pools,override:null,broken:[-1,-1]}
 review={...structuredClone(initial),reason,dir,initial,base:e.mods,original:e.pools,names:focus.map(title),nonce:crypto.randomUUID()}
 return new Promise(ok=>{
 paintLayers();$('release').hidden=false;proceed=()=>{$('release').hidden=true;let picked=review.cancel?null:arbiterPreview(review);review=null;proceed=null;paintLayers();ok(picked)}
 inspect();drawGuide();note('等待主持人复核 · 在右栏点骰或直接确认')
 })
 }


 let layout={},dirty=false,targetPick='',drafts=new Map(),revision=0,pending=new Set()
 try{layout=JSON.parse(localStorage.getItem('wm:dmLayout')||'{}')||{}}catch{}
 function own(){
 let id
 try{id=localStorage.getItem(key+'/private/'+uid+'/@mine')}catch{}
 const u=token(id)&&unit(id)
 if(controls(u))return u
 if(!host&&!offline&&id!=='self'&&controlled().length===1)return controlled()[0]
 }
 function personalInfo(u){
  const card=sessionBook.cards?.find(c=>c.id===sessionBook.links?.[u.id])
  const local=[card?.rank,card?.aspect,card?.resource].filter(Boolean).join(' · ')
  const action=playerStatus(u)||[u.move||u.kind||'待命',u.target?'→ '+title(u.target):''].filter(Boolean).join(' ')
  const incoming=state.units.filter(v=>token(v.id)&&v.target===u.id).map(v=>title(v.id)+(v.move?' · '+v.move:''))
  return [[tactical.label(u),'拼点 '+sign(u.mod),u.durability&&'耐久 '+u.durability,unitCondition(u),u.fx].filter(Boolean).join(' · '),
   local,action,incoming.length&&'指向我　'+incoming.join('、'),u.skill].filter(Boolean).join('\n')
 }
 function paintRole(){
 root.classList.toggle('passenger',!host)
 root.classList.toggle('director',host)
 root.classList.toggle('hasInbox',!!proposals.length);root.querySelector('.roomIdentity b').textContent=host?'外境 / 调度台':'外境 / 乘客席'
 $('localWeather').hidden=host||!show;$('localWeather').textContent=hideWeather?'恢复动效':'隐藏动效'
 $('workbench').hidden=$('directorDesk').hidden=!host
 $('directorDesk').textContent=show?'导演台 · 演出中':'导演台'
 roles.querySelector('.gmCue').hidden=!host||!!layout.noCue
 roles.querySelector('.myTicket').hidden=host
 $('practice').hidden=!host||!!layout.noTrial
 $('backPair').hidden=!host||!!layout.noLegacy
 $('readClashes').hidden=host
 $('live').parentElement.hidden=!host||offline
 root.querySelector('.wj-compact-bar').hidden=learning||offline&&!host
 $('order').hidden=!host
 $('scenery').hidden=!host
 $('declare').hidden=!host
 $('myTurn').disabled=remote||playing||!controlled().length
 $('roundTag').textContent='第 '+((state.round||0)+(playing?0:1))+' 轮 · '+ordered().length+' 组待发'
 $('pendingTag').textContent=playing?'交锋中':dirty?(offline?'未保存':'未发布'):saved?(offline?'已保存':'已同步'):'待编排'
 $('pendingTag').classList.toggle('unsent',dirty)
 $('inbox').classList.toggle('unsent',!!proposals.length)
 $('openScore').textContent=host?'留声机':'收听设置'
 if(!host){
 let u=own()
 const entry=exchange.sent.get(u?.id)
 withdraw.hidden=!['pending','unconfirmed'].includes(entry?.status)
 revise.hidden=!['pending','unconfirmed','returned','accepted'].includes(entry?.status)
 withdraw.disabled=revise.disabled=playing||remote
 $('aimAt').hidden=!u||!unit(targetPick)||unit(targetPick).side===u.side||remote
 $('aimAt').textContent=unit(targetPick)?'对 '+title(targetPick)+' 行动':'对选中单位行动'
 roles.querySelector('.myTicket b').textContent=u?title(u.id):controlled().length?'请选择本次扮演的角色':'等待主持人分配棋子'
 roles.querySelector('.myTicket p').textContent=u?personalInfo(u):controlled().length?'请先选择已授权的棋子。私人笔记仅留在本机。':'可查看公开信息。请主持人分配并发布控制权。'
 $('myTurn').textContent=u?(drafts.has(u.id)?'继续草稿':'声明我的行动'):'选择角色并行动'
 $('pickSelf').textContent=u?'切换角色':'选择角色'
 }
 root.classList.toggle('denseRows',host&&!!layout.dense)
 ticketBar.hidden=(!host&&!playing&&!remote)||(host&&!!layout.noRail&&!playing&&!remote)
 music.status()
 }
 $('localWeather').onclick=()=>{hideWeather=!hideWeather;climate();paintRole()}
 function readShow(meta,initial=false){
 if(!meta||!Object.hasOwn(meta,showKey))return
 let v=meta[showKey]
 if(v===null&&!show)return
 if(v!==null){
 if(!v||typeof v.id!=='string'||!Number.isFinite(v.start)||typeof v.caption!=='string'||v.caption.length>44||typeof v.actor!=='string'||!Number.isInteger(v.bed)||v.bed<0||v.bed>3||![...Object.keys(villagePresets),'无动效'].includes(v.preset))return
 if(v.id===show?.id)return
 show={story:v.story===true,persist:v.persist===true,span:Number.isInteger(v.span)&&v.span>=2000&&v.span<=60000?v.span:7500,lead:v.lead||'',signature:motifs.includes(v.signature)?v.signature:'',front:skyConfig(v.front),id:v.id,start:v.start,caption:v.caption,actor:v.actor,name:token(v.actor)?title(v.actor):'',preset:v.preset,bed:v.bed,layers:weatherSpec(v)?.layers,onlyEffect:v.onlyEffect===true,effect:motifs.includes(v.effect)?v.effect:''}
 }else{show=null;if(reel)stopReel();playheads.clear();setCursor(selectedEncounter());stage.announce?.()}
 music.setBed(show?.bed||0);climate();paintRole();paintStudio();inspect()
 if(!initial)savePlayhead()
 }
 async function openBattle(story=false){
  if(show&&!!show.story===story)return
  if(show?.persist)throw Error('请先结束等待')
  const base=manualBase()
  await perform({...base,story,layers:base.layers||[0,0,0,0]},true,false,true)
 }
 async function perform(data,keep=false,weather=!keep,begin=false,release=false){
 if(data&&show?.persist&&!release)throw Error('请先结束等待')
 if(!host)throw Error('仅主持人可控制舞台')
 if(data&&!show&&!begin)throw Error('请先开始演出或开战')
 if(!data&&playing)throw Error('请等待本轮交锋结束')
 if(!data)stopReel()
 if(data?.actor&&!token(data.actor))throw Error('登场单位已离场，请重新选择')
 let id=epoch,v=data?{story:!!show?.story,...data,lead:data.lead??data.actor,id:crypto.randomUUID(),start:Date.now()}:null
 if(v){
  if(!v.layers)delete v.layers
  v.front=skyConfig(v.front)
  if(v.front&&!v.front.screen&&fronts&&!fronts.choices().some(([id])=>!v.front.map||id===v.front.map))throw Error('未找到对应底图，请改选地图或使用画面天气')
 }
 if(weather&&obr)await publishSky(obr,v?.front)
 if(epoch!==id)throw Error('场景已切换')
 await music.perform(v,keep)
 if(epoch!==id)throw Error('已切换场景，演出未继续');hideWeather=false;readShow({[showKey]:v});climate()
 }
 $('directorDesk').onclick=()=>openDirector(0)
 function openDirector(initial){if(host)showDesk({initial,planning:workspace!=='live',owner:uid,actors:optionList(items),title,box,act,field,run:perform,current:()=>show})}
 $('sheet').addEventListener('close',()=>{if(!$('sheet').open)clearSpawnPreview();if(!openGraph?.active())openGraph=null;syncClashMap();inspect()})
 $('openScore').onclick=music.open
 $('aimAt').onclick=()=>{if(own()&&unit(targetPick)&&own().side!==unit(targetPick).side)declare(own().id,targetPick)}
 $('gmMemo').onclick=()=>{
 if(!host)return
 let area=box('主持人提词 · 仅本机'),text=document.createElement('textarea')
 text.placeholder='场景提示、出场时机、备用对白…';text.dataset.private='true'
 let k=key+'/private/'+uid+'/director'
 try{text.value=localStorage.getItem(k)||''}catch{}
 area.append('同一房间共用此记录。不会发给其他成员。',text,act('保存提词',()=>{try{localStorage.setItem(k,text.value);$('sheet').close()}catch{note('本机存储不可用')}}))
 }
 $('workbench').onclick=()=>{
 if(!host)return
 let area=box('调度台 · 本机布局')
 for(let [k,text] of [['dense','紧凑编队'],['noRail','收起行程票'],['noCue','收起场记快捷栏'],['noTrial','隐藏试掷'],['noLegacy','隐藏双人模式']]){
 let row=document.createElement('label'),input=document.createElement('input');row.className='formLine';input.type='checkbox';input.checked=!!layout[k]
 input.onchange=()=>{layout[k]=input.checked;try{localStorage.setItem('wm:dmLayout',JSON.stringify(layout))}catch{};paintRole()}
 row.append(input,text);area.append(row)
 }
 }
 function pickActor(next){
 let area=box('我的乘客 · 已授权的棋子')
 for(let u of controlled())area.append(act(title(u.id)+' · '+u.id.slice(-4),()=>{
 try{localStorage.setItem(key+'/private/'+uid+'/@mine',u.id)}catch{note('无法保存角色选择')}
 inspected=u.id;$('sheet').close();render();if(next)declare(u.id)
 }))
 if(!area.childElementCount)area.textContent='请主持人在「控制权」中分配棋子并发布。'
 }
 $('pickSelf').onclick=()=>pickActor(false)
 $('myTurn').onclick=()=>own()?declare(own().id):pickActor(true)
 window.addEventListener('storage',e=>{
  if(!host&&e.key===key+'/private/'+uid+'/@mine'){
   render()
  }
 })
 const clearTrial=act('清除试掷',()=>{clearPractice();drawGuide()})
 throwHint.before(clearTrial);clearTrial.hidden=true
 function clearPractice(){
 trials=[];clearTrial.hidden=true;inspect();if(ordered().length)hintArrow(ordered()[0].a.id,ordered()[0].b.id,true)
 }
 function inspect(){
 syncTestButtons()
 if(arena)stage.sync()
 stage.vitals?.(root.hidden?[]:state.units.filter(u=>token(u.id)).map(u=>pawnVitals(u,u.id===lastSelected)))
 root.querySelectorAll(".unit").forEach(row=>row.classList.toggle("mapSelected",row.dataset.id===inspected))
 let u=unit(inspected)
 dock.set({host,watching:remote,skin:styleIndex(),booth:host?boothState():null,prefix:uid?key+'/private/'+uid+'/':'',choices:controlled().map(u=>[u.id,title(u.id)+' · '+u.id.slice(-4),personalInfo(u)]),mine:own()?.id,name:token(inspected)?title(inspected):'',detail:!token(inspected)?'':u?tactical.label(u)+(u.durability?' · 耐久 '+u.durability:'')+' · 拼点 '+sign(u.mod)+'　'+(token(u.target)?'→ '+title(u.target):'待命')+'\n'+(intentOf(u)?intentOf(u)+'\n':'')+(u.skill||'未记录公开能力')+'\n效果 · '+(u.fx||'无')+(unitCondition(u)?'\n'+unitCondition(u):''):'尚未编队',round:state.round,log:(trials.length?trials:state.log).map(l=>reportEntry(l,!!trials.length)),involved:state.log.map(l=>l.ids),match:focus.map(title).join(' / ')})
 }
 let lastSelected='',deselectTimer
 function mapSelect(ids,explicit=false){
  clearTimeout(deselectTimer)
  if(resetBusy)return
  const next=ids?.length===1?ids[0]:''
  if(next===lastSelected&&!arena&&!explicit&&!(mapAim?.range&&!mapAim.target&&next!==mapAim.actor))return
  lastSelected=next
  if(!token(next)){
   orders.clear()
   if(!playing&&!remote){
    inspected=targetPick=''
    endArrow()
    if(!host)paintRole()
    inspect()
   }
   return
  }
  inspected=next;chosen=''
  if(!host){targetPick=next;paintRole()}
  inspect()
  if(!unit(next)||root.hidden||$('sheet').open)return orders.clear()
  if(!playing&&!remote){
   if(!orders.aiming())hintArrow(next)
   orders.select(next)
   root.querySelector('.mapSelected')?.scrollIntoView({block:'nearest'})
  }
 }
 if(obr)obr.player.onChange(p=>{
  if(p.role&&host!==(p.role==='GM')){init();return}
  if('selection' in p){
   clearTimeout(deselectTimer)
   // Owlbear can report a transient empty selection while switching tokens.
   if(!p.selection?.length&&orders.aiming())deselectTimer=setTimeout(()=>mapSelect([]),130)
   else mapSelect(p.selection)
  }
 })
 function assignDrag(from,to){
 if(!from||!to)return
 if(playing||remote)return
 if(!host){if(unit(from.dataset.id)?.side===unit(to.dataset.id)?.side)return note('请拖到对方或使用声明行动');return declare(from.dataset.id,to.dataset.id)}
 let a=unit(from.dataset.id),b=unit(to.dataset.id)
 if(!a||!b||a.side===b.side){note('请拖到对方的棋子上');return}
 if(a.kind==='防御')return tactical.open(a.id)
 let err=tactical.issue(a,b);if(err){note(err);return tactical.open(a.id)}
 if(!['拦截','交锋'].includes(a.kind)&&a.kind)Object.assign(a,{kind:'交锋',object:'',move:'',motif:'素描'})
 a.target=b.id;inspected=b.id;chosen='';changed();hintArrow(a.id,b.id,true)
 }
 bindDrag(root.querySelector('.columns'),'.head','.unit',assignDrag)
 root.addEventListener('hoverdrop',e=>{let [a,b]=e.detail;if(a&&b&&unit(a)?.side!==unit(b)?.side)hintArrow(a,b)})
 root.addEventListener('floatdrop',e=>assignDrag(...e.detail.map(id=>[...root.querySelectorAll('.unit')].find(v=>v.dataset.id===id))))
 function box(name){
 if(autoQueue){stopGroup();boothMessage='打开工具 · 已停止连播';inspect()}
 $('sheet').querySelector(':scope > .boothNotice')?.remove()
 clearSpawnPreview()
 if(openGraph){openGraph=null;syncClashMap()}
 $('sheetBody').onkeydown=null;$('sheetBody').oninput=null;delete $('sheetBody').dataset.private;$('sheetBody').classList.remove('stationForm','monsterRoster');$('sheetBody').scrollTop=0;delete $('sheetBody').dataset.preserveMusic;let d=$('sheet');d.querySelector('h2').textContent=name;$('sheetBody').replaceChildren();if(!d.open)d.showModal();return $('sheetBody')
 }
 function photo(it){
 let actor=unit(it.id);it=token(actor?.face)||it
 let tile=document.createElement('span');tile.className='tile';tile.dataset.size=actor?.size||'标准'
 tile.textContent=title(it.id)[0]
 if(offline){tile.style.backgroundImage='url(portraits.png)';tile.style.backgroundPosition=(it.index%3)*50+'% '+(it.index>2?100:0)+'%';tile.textContent=''}
 else if(/^https:\/\//.test(it.image?.url)){let pic=new Image();pic.alt='';pic.src=it.image.url;pic.onload=()=>tile.replaceChildren(pic)}
 return tile
 }
 function chooser(){
 let area=box('棋子编队 · '+items.length+' 枚可选'),draft=new Map(state.units.map(u=>[u.id,u.side]))
 let tip=document.createElement('p');tip.textContent='拖动头像到甲方、乙方或未编入，也可以点击或用下拉框。'
 let grid=document.createElement('div');grid.className='roster'
 let board=document.createElement('div'),zones=document.createElement('div')
 zones.className='zones'
 for(let j of [0,-1,1]){let z=document.createElement('div');z.dataset.side=j;z.textContent=['甲方','未编入','乙方'][[0,-1,1].indexOf(j)];z.className='side'+j;zones.append(z)}
 board.append(zones,grid);area.append(tip,board)
 bindDrag(board,'.roster button','[data-side]',(from,to)=>{draft.set(from.dataset.id,+to.dataset.side);paint()})
 function paint(){
 grid.replaceChildren()
 for(let it of items){
 let card=document.createElement('div'),select=document.createElement('select')
 let side=draft.get(it.id)??-1
 let face=act(title(it.id),()=>{select.value=side===1?-1:side+1;select.onchange()})
 face.dataset.id=it.id;face.dataset.caption=title(it.id);face.prepend(photo(it));face.title=it.id
 for(let i=-1;i<2;i++)select.add(new Option(['未编入','甲方','乙方'][i+1],i,false,i===side))
 function color(){card.className='side'+side}
 select.onchange=()=>{side=+select.value;draft.set(it.id,side);color()}
 color();card.append(face,select);grid.append(card)
 }
 }
 paint()
 let foot=document.createElement('p')
 for(let side of [0,1])foot.append(act('将地图选中项编入'+(side?'乙':'甲'),async()=>{
 let ids=offline?items.filter(i=>+(i.index>=3)===side).map(i=>i.id):await obr.player.getSelection()
 if(!ids?.length){tip.textContent='地图未选择棋子，可直接点头像。';return}
 ids.forEach(id=>draft.set(id,side));paint()
 }))
 foot.append(act('应用编队',()=>{
 if(workspace==='config'){clearTimeout(timer);$('live').checked=false}
 state.units=items.filter(it=>draft.get(it.id)>=0).map(it=>({...unit(it.id)||{id:it.id,mod:0,fx:'',target:''},side:draft.get(it.id)}))
 for(let u of state.units){if(!unit(u.target)||u.side===unit(u.target).side)u.target='';if(u.extra)u.extra=u.extra.filter(x=>unit(x.target)&&unit(x.target).side!==u.side)}
 chosen='';$('sheet').close();changed()
 }))
 area.append(foot)
 }
 function detail(u){
 inspected=u.id;inspect()
 let body=box(title(u.id)+' · 公开效果'),mod=document.createElement('input'),fx=document.createElement('textarea')
 mod.type='number';mod.min=-99;mod.max=99;mod.value=u.mod
 fx.maxLength=160;fx.placeholder='如 潮湿、隐秘、护骰… 仅记录，不自动叠加';fx.value=u.fx
 mod.disabled=fx.disabled=!host||playing
 let skill=document.createElement('textarea')
 skill.placeholder='公开秘仪 · 每行一项，可在声明行动时选用';skill.value=u.skill||'';skill.maxLength=360;skill.disabled=fx.disabled
 const bind=document.createElement('input');bind.type='checkbox';bind.checked=!!u.bound;bind.disabled=fx.disabled
 const row=field(body,'阵线 · '+tactical.label(u),['自动','前排','后排'],u.row||'自动')
 row.disabled=fx.disabled
 body.append('拼点加值　',mod,bind,' 受限 · 状态标记',skill,'公开秘仪每行一个，标「远程」可越排，标「长柄」可从后排攻击前排。默认近战。',fx)
 const entries=ordered().map((p,i)=>[p,i]).filter(([p])=>p.a===u||p.b===u)
 for(const [p,i] of entries){
  const line=document.createElement('p');line.textContent=(i+1)+'　'+actionText(p);body.append(line)
 }
 if(host&&!playing)body.append(act('应用',()=>{
 let m=mod.valueAsNumber;if(!Number.isInteger(m)||Math.abs(m)>99){mod.reportValidity();return}
 u.row=row.value;u.bound=bind.checked;u.mod=m;u.skill=skill.value.trim();u.fx=fx.value.trim();$('sheet').close();changed()
 }))
 }
 function personal(which){
 if(typeof which!=='string')which=''
 if(!uid){note('未取得玩家身份，个人属性暂不可用');return}
 let body=box('乘客档案 · 仅本机'),s=document.createElement('select'),memo=document.createElement('textarea')
 s.add(new Option('个人记录','self'))
 for(let u of controlled())s.add(new Option(title(u.id)+' · '+u.id.slice(-5),u.id))
 const prefix=key+'/private/'+uid+'/',storage=()=>prefix+s.value
 let hint=document.createElement('p');hint.textContent='每个棋子可单独记一张自己的属性卡。只写入当前浏览器，不上传，不代表获得该棋子的控制权。'
 memo.dataset.private='true';memo.placeholder='位格 / 主性相 / 实相 / 秘仪 / 状态…'
 function load(){try{memo.value=localStorage.getItem(storage())??''}catch{hint.textContent='浏览器禁止本地存储'}}
 try{let pick=which||localStorage.getItem(prefix+'@mine');if([...s.options].some(o=>o.value===pick))s.value=pick}catch{}
 s.onchange=load;load()
 body.append(hint,s,memo,act('保存到本机',()=>{try{if(memo.value)localStorage.setItem(storage(),memo.value);else localStorage.removeItem(storage());localStorage.setItem(prefix+'@mine',s.value);paintStudio();inspect();hint.textContent='已保存 · '+s.selectedOptions[0].text}catch{hint.textContent='未保存，请检查本地存储设置'}}))
 }
 function pairs(units=state.units){
 let result=[]
 for(let u of units){
 let v=units.find(x=>x.id===u.target)
 if(!v||u.side===v.side||!token(u.id)||!token(v.id))continue
 if(v.target===u.id&&u.side===1)continue
 result.push({a:u.side?v:u,b:u.side?u:v,dir:v.target===u.id?'both':u.side?'b':'a'})
 }
 for(const u of units)for(const extra of u.extra||[]){
  const v=units.find(x=>x.id===extra.target)
  if(v&&v.side!==u.side&&token(u.id)&&token(v.id))result.push({a:u.side?v:u,b:u.side?u:v,dir:u.side?'b':'a',extra})
 }
 return result
 }
 function choose(u){
 if((arena||orders.aiming()||u.id===lastSelected&&!chosen)&&!playing&&!remote)return mapSelect([u.id],true)
 inspected=u.id;if(!host){targetPick=u.id;paintRole()}inspect();hintArrow(u.id,'',true);if(!host||playing)return
 let a=unit(chosen)
 if(!a||a.side===u.side){chosen=chosen===u.id?'':u.id;render();note(chosen?'已选 '+title(chosen)+'，点对方头像指定目标':'已取消选中');return}
 if(a.kind==='防御')return tactical.open(a.id)
 let err=tactical.issue(a,u);if(err){note(err);return tactical.open(a.id)}
 if(!['拦截','交锋'].includes(a.kind)&&a.kind)Object.assign(a,{kind:'交锋',object:'',move:'',motif:'素描'})
 a.target=u.id;chosen='';changed();hintArrow(a.id,u.id,true)
 }
 function render(){
 hoverUnit=''
 paintStudio()
 $('admin').hidden=!host
 $('network').textContent=(offline?'单机演示':host?'主持人':'玩家')+(state.drill?' · 5v5 测试':offline?'':' · '+items.length+' 枚')
 for(let i of [0,1]){
 let list=$('camp'+i);list.replaceChildren()
 const group=state.units.filter(u=>u.side===i&&token(u.id))
 list.previousElementSibling.querySelector('.wj-faction-count').textContent=String(group.length).padStart(2,'0')
 for(let u of group){
 let row=document.createElement('div');row.className='unit wj-unit-row side'+i+(u.down?' downed':'')+(chosen===u.id?' pick selected':'')+(focus.includes(u.id)?' current':'')
 let f=act('',()=>choose(u));f.className='head';const avatar=photo(token(u.id));avatar.classList.add('wj-unit-avatar');f.append(avatar)
 row.dataset.id=f.dataset.id=u.id;f.dataset.caption=title(u.id);f.title='点击查看或拖到对方指定目标';let info=document.createElement('div'),name=document.createElement('b'),fx=document.createElement('small'),intent=document.createElement('span')
 name.textContent=tactical.label(u)+' · '+title(u.id)+'  '+sign(u.mod)
 let last=state.log.filter(l=>l.ids.includes(u.id)).at(-1)
 let result=last?(last.win<0?'平局':last.ids[last.win]===u.id?'胜出':'失败'):''
 const request=host&&proposals.find(p=>p.actor===u.id)
 const status=host?(request?'有提案':''):turns.receipt(exchange.sent.get(u.id))
 intent.className='targetText wj-unit-detail wj-meta'
 intent.textContent=[token(u.target)?title(u.target):u.kind||(!status&&!result?'待命':''),status,result].filter(Boolean).join('　')
 if(token(u.target))intent.classList.add('aimed')
 if(result==='失败')intent.style.color='#ff8267'
 fx.textContent=[unitCondition(u),describe(u),u.fx].filter(Boolean).join('　');fx.hidden=!fx.textContent&&!u.bound;fx.title=u.fx
 const identity=document.createElement('div')
 identity.className='wj-unit-name';identity.append(name)
 const moves=ordered().flatMap((p,j)=>p.a===u||p.b===u?[(j+1)+' '+actionLabel(p,p.a===u?0:1)+' → '+title(p.a===u?p.b.id:p.a.id)]:[])
 if(moves.length){
  const tags=document.createElement('span');tags.className='wj-unit-target'
  for(const move of moves)tags.append(clashTag(move,'action'))
  info.append(identity,tags)
 }else info.append(identity)
 info.append(intent,fx);f.append(info);row.append(f,act('能力',()=>detail(u)))
 const pick=act('选招',()=>tactical.open(u.id))
 pick.disabled=playing||remote||u.down||!controls(u)
 row.append(pick)
 if(request)row.append(act('提案',openInbox))
 if(u.bound)fx.textContent=['受限',fx.textContent].filter(Boolean).join(' · ')
 if(token(u.target)&&unit(u.target)){
 const result=tactical.check(u,unit(u.target))
 intent.textContent+=' · '+tactical.desc(result)
 if(result.error)intent.style.color='#ff8267'
 }
 if(host&&(u.target||u.kind)&&!playing)row.append(act('撤',()=>{Object.assign(u,{target:'',kind:'',move:'',motif:'',object:''});changed()}))
 f.title=[name.textContent,...moves,intent.textContent,fx.textContent].filter(Boolean).join(' · ')
 if(moves.length===1&&token(u.target)&&!status&&!result&&intent.textContent.endsWith(' · 可达')&&moves[0].endsWith(' → '+title(u.target))){
  const tags=info.querySelector('.wj-unit-target')
  intent.title=intent.textContent
  intent.replaceChildren(tags)
 }
 row.classList.toggle('manyActions',row.childElementCount>3)
 row.onmouseleave=()=>{hoverUnit='';if(!playing&&!remote&&!chosen&&!orders.aiming()&&!lastSelected&&aimActive)endArrow();else syncClashMap()}
 row.onmouseenter=()=>{if(!playing&&!remote&&!chosen&&!orders.aiming()&&!lastSelected){hoverUnit=u.id;inspected=u.id;inspect();hintArrow(u.id);syncClashMap()}};list.append(row)
 }
 if(!list.childElementCount)list.textContent=host?'从「棋子编队」加入角色':'等待主持人编队'
 }
 $('admin').querySelectorAll('button,input').forEach(el=>el.disabled=playing)
 syncTestButtons()
 updateBoard()
 $('practice').disabled=remote||playing||!pairs().length
 $('settle').disabled=playing||!pairs().length
 $('live').disabled=playing
 orders.refresh();$('backPair').disabled=playing
 if(openGraph?.active()&&!openGraph.editable)openGraph.paint()
 syncClashMap()
 inspect();refreshInbox()
 }
 function changed(){
 exchange.changed()
 revision++;dirty=true
 endArrow(!ordered().length);if(trials.length)clearPractice()
 state.order=(state.order||[]).filter(k=>pairs().some(p=>pairKey(p)===k));state.stamp='';render();if(ordered().length)hintArrow(ordered()[0].a.id,ordered()[0].b.id,true);note('已指定 '+pairs().length+' 组 · '+($('live').checked?'等待同步':'本机草稿，发布后全桌可见'))
 if($('live').checked){clearTimeout(timer);timer=setTimeout(()=>publish().catch(err=>note(err.message)),250)}
 }
 function publish(cast=null){
 clearTimeout(timer)
 let payload=structuredClone({step:'attack',drill:state.drill||'',resetId:state.resetId||'',ground:offline?state.ground||[]:[],units:state.units,log:state.log,past:state.past||[],round:state.round,weather:weatherSpec(state.weather),order:state.order||[],theme:state.theme||themes[0],skin:styleIndex(),cast,stamp:crypto.randomUUID()}),id=epoch
 let edit=revision,waiting=pending
 waiting.add(payload.stamp)
 sending=sending.catch(()=>{}).then(async()=>{
 if(id!==epoch)return
 if(offline){if(!learning)localStorage.setItem(key,JSON.stringify(payload))}
 else{
 if(!host||await obr.player.getRole()!=='GM')throw Error('仅主持人可以发布')
 turns.fit(payload)
 if(id!==epoch)return
 await obr.scene.setMetadata({[key]:payload})
 }
 if(id!==epoch)return
 saved=payload.stamp
 exchange.afterPublish(payload)
 if(revision===edit){dirty=false;paintRole();inspect()
 if(!playing)note(offline?'已保存到本机':'已发布 · 场景内共享')}
 }).catch(e=>{
 if(id===epoch){dirty=true;paintRole()}
 throw e
 }).finally(()=>waiting.delete(payload.stamp))
 return sending
 }
 let animation=0
 function apply(meta){
 let x=meta?.[key]
 if(!x||pending.has(x.stamp)||x.stamp===saved||!Array.isArray(x.units)||!Array.isArray(x.log))return
 if(playing&&host)return
 if(playing)playing=false
 if(!x.units.every(u=>u&&typeof u.id==='string'&&[0,1].includes(u.side)&&Number.isInteger(u.mod)&&Math.abs(u.mod)<=99&&typeof u.target==='string'&&typeof u.fx==='string'))return
 if(x.units.some(u=>u.extra!=null&&(!Array.isArray(u.extra)||u.extra.some(a=>!a||!['id','target','move','kind','motif'].every(k=>typeof a[k]==='string')))))return
 if(x.order&&!Array.isArray(x.order)||x.units.some(u=>['move','motif','kind','skill','object'].some(k=>u[k]!=null&&typeof u[k]!=='string')))return
 if(x.units.some(u=>['alias','face','size'].some(k=>u[k]!=null&&typeof u[k]!=='string')))return
 if(!x.log.every(v=>Array.isArray(v?.ids)&&v.ids.length===2&&[-1,0,1].includes(v.win)&&typeof v.summary==='string'))return
 if(x.units.some(u=>['phase','condition'].some(k=>u[k]!=null&&typeof u[k]!=='string')||u.down!=null&&typeof u.down!=='boolean'))return
 if(x.log.some(v=>v.hits!=null&&(!Array.isArray(v.hits)||v.hits.length!==2||v.hits.some(h=>h!=null&&(typeof h.damage!=='string'||typeof h.down!=='boolean')))))return
 if(x.past!=null&&(!Array.isArray(x.past)||x.past.some(l=>!Array.isArray(l?.ids)||l.ids.length!==2||typeof l.record!=='string'||!Number.isInteger(l.round)||!Number.isInteger(l.index)||!Array.isArray(l.tot))))return
 if([...(x.past||[]),...x.log].some(l=>l.ids.some(id=>typeof id!=='string')||l.names!=null&&(!Array.isArray(l.names)||l.names.some(n=>typeof n!=='string'))))return
 if([...(x.past||[]),...x.log].some(l=>['hits','estimate'].some(k=>l[k]!=null&&(!Array.isArray(l[k])||l[k].length!==2))))return
 if(x.units.some(u=>u.pilot!=null&&typeof u.pilot!=='string'||u.durability!=null&&typeof u.durability!=='string'||u.delegate!=null&&(typeof u.delegate.id!=='string'||!Number.isInteger(u.delegate.round))))return
 if(x.resetId&&x.resetId!==state.resetId)clearBattleView()
 const newResult=!!saved&&x.log.length&&x.log.at(-1).record!==state.log.at(-1)?.record&&x.round>=state.round
 if(trials.length)clearPractice();dirty=false;saved=x.stamp;state=structuredClone(x);climate();chosen='';let run=++animation
 if(!host)exchange.sync(state,playerId)
 if(arena&&state.drill)for(const [i,u] of state.units.entries())if(!token(u.id))items.push({id:u.id,index:u.side*3+i%3,position:u.localPos,name:u.alias})
 if(!(openGraph?.active()&&!openGraph.editable)&&!$('sheetBody').dataset.preserveMusic&&!$('sheetBody').matches('[data-private]')&&!$('sheetBody').querySelector('[data-private]'))$('sheet').close()
 remote=false;focus=[];render()
 // A publication refreshes the local draft in render(). Do not replace its
 // preview with the first scheduled attack while the player is still aiming.
 if(x.cast&&Math.abs(Date.now()-x.cast.start)>=2300)endArrow()
 if(!x.cast&&!orders.aiming()){
  const p=!host&&exchange.sent.get(own()?.id)
  if(p&&turns.open(p)&&p.target&&['交锋','拦截'].includes(p.kind))hintArrow(p.actor,p.target,tactical.r.option(unit(p.actor),p.move))
  else if(!x.log.length&&ordered().length)hintArrow(ordered()[0].a.id,ordered()[0].b.id)
  else{endArrow();stage.stop(!x.log.length||!pairs().length)}
 }
 if(!host&&x.cast&&Math.abs(Date.now()-x.cast.start)<2300&&Array.isArray(x.cast.ids)&&x.cast.ids.length===2&&x.cast.ids.every(id=>token(id))){
 try{
 let roll=reviewedRoll(x.cast.pools,x.cast.mods,x.cast.broken,x.cast.override);roll.direct=x.cast.direct
 endArrow(false);remote=true;focus=x.cast.ids;render();cue(x.cast.start);setTimeout(()=>{if(run===animation&&remote){remote=false;focus=[];stage.stop();render();note('等待主持人同步结果')}},4600);$('match').textContent=focus.map(title).join('　↔　')
 note('主持人正在结算 · 同步骰面')
 roll.labels=focus.map(title);stage.play({...x.cast,arts:Array.isArray(x.cast.arts)&&x.cast.arts.length===2?x.cast.arts:castArt(focus).arts,theme:x.cast.theme||state.theme,labels:roll.labels});dock.roll(roll,Math.max(0,Date.now()-x.cast.start));runTray(ctx,roll,()=>run===animation,Math.max(0,Math.min(1700,Date.now()-x.cast.start)))
 return
 }catch{}
 }
 if(x.log.length){
 let last=x.log.at(-1)
 $('match').textContent=report(last)
 try{let ev=reviewedRoll(last.pools,last.mods,last.broken,last.override);ev.direct=last.direct;ev.labels=last.ids.map(title);dock.roll(ev,2200);paintTray(ctx,ev,2200)}catch{}
 }else{$('match').textContent='';dock.roll(null);paintTray(ctx,null,0)}
 if(!x.cast&&(offline||newResult||!x.log.length))mapResults()
 note(x.log.length?'第 '+x.round+' 轮 · '+x.log.length+' 组已结算，点战报查看':'已读取场景编队')
 }
 // Results are projected in this client's transparent layer. Never put a
 // selectable block of dice or log text on top of another scene item.
 function broadcastScores(log){
  if(offline)return
  stage.announce(log.slice(-3).flatMap(l=>{
   if(!l.ids.every(token)||!l.tot?.every?.(Number.isFinite))return []
   const names=l.ids.map(title)
   return [{record:recordKey(l,log.indexOf(l)),sides:l.ids.map((id,k)=>({
    name:names[k]+(items.some(it=>it.id!==id&&title(it.id)===names[k])?' · '+id.slice(-4):''),
    url:(token(unit(id)?.face)||token(id)).image?.url||'',
    total:l.direct===k?'—':l.tot[k],result:l.win<0?'平':l.win===k?'胜':'负'
   }))}]
  }))
 }
 function mapResults(log=state.log,practice=false){
  if(!offline){if(!practice)broadcastScores(log);return}
  if(!stage.report)return
  const labels=[]
  for(const u of state.units){
   if(!token(u.id))continue
   const entries=log.filter(l=>l.ids.includes(u.id)&&l.ids.every(token))
   const l=entries.at(-1),k=l?.ids.indexOf(u.id)
   const parts=[]
   if(l){
    const incoming=l.direct===k
    parts.push(incoming?'受击':(l.win<0?'平':l.win===k?'胜':'败')+' '+(l.tot?.[k]??''))
    if(entries.length>1)parts.push(entries.length+' 次')
    const hit=l.hits?.[k]||l.estimate?.[k]
    if(hit?.damage)parts.push((hit.estimate?'预伤 ':'伤 ')+hit.damage)
   }
  // Status stays below the token even when results are cleared or targeting is active.
   if(parts.length)labels.push({id:u.id,side:u.side,ink:u.down||l&&l.win>=0&&l.win!==k?'#ff9475':'#ffe2a1',text:(practice?'试 · ':'')+parts.join(' · ')})
  }
  stage.report(labels)
 }
 async function marks(clear,id=epoch,practice=null){
  if(id!==epoch||!stage.report)return
  if(clear&&!practice){stage.announce?.();return stage.report([])}
  mapResults(!clear&&practice||state.log,!clear&&!!practice)
 }
 async function retireLegacyLabels(api,all,id){
  const old=all.filter(it=>it.type==='LABEL'&&it.metadata?.[marker]===true)
  if(id===epoch&&old.length)await api.deleteItems(old.map(it=>it.id))
 }
 async function finishQuietRound(){
  if(!host||playing||resetBusy||boothBusy||ordered().length||turnSummary().invalid.length)return
  const previous=state,id=epoch,wasDirty=dirty
  playing=true;orders.clear();endArrow();$('sheet').close()
  state=structuredClone(previous)
  state.past=turns.archive(state);state.log=[];state.round=turns.next(state);state.order=[]
  tactical.step()
  try{
   await publish()
   if(id!==epoch)return
   exchange.closeRound();undo=previous;drafts.clear();clearPractice()
   $('match').textContent='';dock.roll(null);paintTray(ctx,null,0);mapResults()
   note('第 '+state.round+' 轮已结束 · 无交锋')
  }catch(e){if(id===epoch){state=previous;dirty=wasDirty;note(e.message)}}
  finally{if(id===epoch){playing=false;render()}}
 }
 async function play(write,checked=false){
 if(playing||placing||!host||boothBusy||resetBusy)return
 if(show?.persist)return note('请先结束等待')
 resetTransport()
 let queue=ordered(),id=epoch
 if(!queue.length)return
 if(write&&!checked&&(proposals.length||turnSummary().invalid.length))return preflight(true)
 const invalid=tactical.problem(state.units);if(invalid){note(invalid);return}
 workspace="live";orders.clear();endArrow(false);hold=fast=false;currentStep=0;totalSteps=queue.length;playing=true;chosen='';clearTimeout(timer);const run=++animation
 const priorUndo=undo,wasDirty=dirty
 let log=[],started=false,original=null
 function beginRound(){
  if(started||!write)return
  started=true;exchange.closeRound();drafts.clear()
 }
 function rollback(){
  if(!original||id!==epoch||run!==animation)return
  state=original;undo=priorUndo;dirty=wasDirty;mapResults()
 }
 try{
 if(trials.length)await clearPractice()
 stage.announce?.();stage.report?.([])
 if(write){
  await openBattle()
  if(id!==epoch||run!==animation)return
  original=structuredClone(state);undo=original
  state.past=turns.archive(state);state.log=[];state.round=turns.next(state)
 }
 for(const pair of queue){
 const {a,b,dir,extra}=pair
 if(id!==epoch)return
 if(!token(a.id)||!token(b.id))continue
 const actors=[a,b].map(u=>({...u,...(extra&&focusTarget(u)?{move:extra.move,kind:extra.kind}:{}),target:focusTarget(u),extra:[]}))
 let error=tactical.problem(actors)
 function focusTarget(u){return u===a&&dir!=='b'?b.id:u===b&&dir!=='a'?a.id:''}
 if(error){note(error);continue}
 let e=trayRoll();e=resolve({...e,mods:[a.mod,b.mod]})
 fast=false;currentStep++;focus=[a.id,b.id];render()
 const triggered=write&&pauseMatch(e)
 if(armed||triggered){
 const reason=triggered?pauseLabel():'预约复核'
 if(triggered&&!pauseRule().repeat)setPause(null)
 let picked=await reviewOnce(e,reason,dir);if(id!==epoch||run!==animation)return;if(!picked){note('已中断本组');continue}e=picked;drawGuide()}
 const direct=directWinner(dir,e.override)
 if(direct!=null){e.override=direct;e.win=direct}
 let ties=0
 while(e.win<0&&e.override==null&&ties<100){ties++;e=reviewedRoll(trayRoll().pools,e.mods,e.broken)}
 const impact=tactical.impact(actors[0],actors[1],e,dir)
 if(dir!=='both'&&e.win===(dir==='a'?0:1))e.direct=1-e.win
 $('match').textContent=title(a.id)+'　'+(dir==='both'?'↔':dir==='a'?'→':'←')+'　'+title(b.id)
 note((write?'正式':'试掷')+'　'+(log.length+1)+' / '+queue.length)
 await stage.open()
 if(id!==epoch||run!==animation)return
 let cast={...castArt(focus,pair),direct:e.direct,hits:impact.hits,ids:focus.slice(),mods:e.mods,pools:e.pools,override:e.override??null,broken:e.broken||[-1,-1],dir,start:Date.now()}
 if(write&&!offline)await publish(cast)
 if(id!==epoch||run!==animation)return
 if(!offline)beginRound()
 cue(Date.now());stage.play({...cast,labels:focus.map(title),start:Date.now()})
 e.labels=focus.map(title);dock.roll(e);if(!await runTray(ctx,e,()=>epoch===id&&run===animation&&!fast)){if(epoch!==id||run!==animation)return;dock.roll(e,2200);paintTray(ctx,e,2200)}
 stage.stop(false)
 if(!token(a.id)||!token(b.id))continue
 let summary=(e.audit||'')+focus.map((i,k)=>e.direct===k?title(i)+' · 未对拼':title(i)+'〈'+cast.arts[k].label+'〉'+' ['+e.pools[k].map((v,j)=>e.broken?.[k]===j?'×'+v:v).join(' ')+'] '+equation(e,k,2000)).join('　/　')+'　'+(e.win<0?'平局':title(focus[1-e.win])+' 失败')
 summary+=(ties?' · 再投 '+ties+' 次':'')+(impact.text?' · '+impact.text:'')
 log.push({direct:e.direct,estimate:impact.hits,record:crypto.randomUUID(),dir,arts:cast.arts,ids:focus.slice(),names:focus.map(title),win:e.win,tot:e.tot,summary,mods:e.mods,pools:e.pools,override:e.override??null,broken:e.broken||[-1,-1]})
 if(write){
 state.log=log
 if(extra){
  const actor=dir==='a'?a:b
  actor.extra=actor.extra.filter(x=>x.id!==extra.id)
 }else{
 if(a.target===b.id){a.target='';a.kind='';a.move='';a.motif=''}
 if(b.target===a.id){b.target='';b.kind='';b.move='';b.motif=''}
 }
 if(currentStep===totalSteps&&!pairs().length&&!learning)tactical.step()
 render()
 await publish()
 if(id!==epoch||run!==animation)return
 beginRound();await marks(false,id)
 }else{trials=log;clearTrial.hidden=false;inspect();await marks(false,id,trials)}
 if(id!==epoch)return
 $('match').textContent=summary
 if(hold&&currentStep<totalSteps){await new Promise(ok=>{resume=ok;updateBoard();paintLayers();inspect()});resume=null;if(run!==animation)return}
 }
 if(write&&!log.length&&original){rollback();if(started)await publish();note('本轮未结算 · 保留原编排');return}
 note(write?'结算完成 · '+log.length+' 组'+(offline?' · 单机':' · 已播报'):'试掷完成 · 未发布')
 }catch(err){if(!started)rollback();if(id===epoch)note('结算中断 · '+err.message)}
 finally{if(run===animation){stage.stop();playing=false;hold=false;resume=null;focus=[];render()}}
 }
 function visible(it){return (it.type==='IMAGE'||it.type==='LABEL'&&(it.metadata?.[key+'/stand-in']||it.metadata?.[key+'/monster']))&&it.visible!==false&&!['MAP','FOG'].includes(it.layer)}
 function sceneItems(all){
 fronts?.collect(all)
 tactical.collect(all)
 items=all.filter(visible);render()
 }
 async function init(){
 clues.reset();resetTransport()
 hoverUnit='';temporaryLink=null;mapArrows?.reset()
 fronts?.reset()
 stopReel()
 resetBusy=false;root.inert=false;clearTimeout(deselectTimer);stage.announce?.();stage.report?.([])
 playheads.clear();cueHistory=[];rehearsal=null;cueRetry=null;cuePreview=null;cuePlan=null;clearTimeout(rehearsalTimer)
 orders.clear();lastSelected='';targetPick='';drafts.clear();revision=0;pending=new Set();dirty=false;proceed?.();armed=false;boothBusy=false;boothMessage='';show=null;music.reset();let id=++epoch;animation++;aimActive=false;stage.climate(null);resume?.();resume=null;exchange.reset();playerId=connection='';undo=null;sounds.forEach(clearTimeout);sounds=[];remote=hold=fast=false;stage.stop();clearTimeout(timer);unsub?.();unsub=null
 playing=false;saved='';chosen='';state={units:[],log:[],round:0};items=[];uid='';host=offline;focus=[];$('live').checked=false
 trials=[];clearTrial.hidden=true;inspected='';dock.roll(null);$('sheet').close();render();paintTray(ctx,null,0)
 try{
 if(offline){
 host=!passengerDemo;uid=learning?'demo-training':host?'demo':'demo-player';loadBook();clues.start();items=people.map((p,index)=>({id:'demo'+index,index,name:p.name,position:{x:p.x,y:p.y}}))
 state.units=items.map((p,i)=>({id:p.id,mod:people[i].mod,side:+(i>=3),target:'demo'+(i+3)%6,fx:'',motif:motifs[[1,2,3,4,5,0][i]],move:['持握雷霆 · 远程','余音 · 远程','远程攻击','远程攻击','远程攻击','远程攻击'][i]}))
 if(arena)for(const [i,u] of state.units.entries()){
  u.target='';u.skill=u.move==='远程攻击'?'':u.move;u.move='';u.motif=''
  u.durability=['3｜3｜3','3｜2｜0','3｜3｜1','3｜3','3｜1','3｜3'][i]
  u.condition=['护盾','潮湿、隐秘','','虚弱','燃烧×2、流血',''][i]
 }
 if(learning){items[3].position.x=items[0].position.x+140;items=items.filter(p=>[0,3].includes(p.index));state.units=state.units.filter(x=>token(x.id));for(let u of state.units){u.target='';u.move=''}}
 render();note(host?'独立演示 · 先选招再连线，试掷不改记录':'乘客演示 · 选择自己的角色后声明行动')
 if(!learning)try{
  const loaded=JSON.parse(localStorage.getItem(key))
  if(host)try{items.push(...casts().restoreLocal(loaded))}catch{}
  apply({[key]:loaded})
 }catch{}
 if(learning)note('练习场 · 随时可以退出')
 const screen=new URLSearchParams(location.search).get('view')
 if(screen==='plan')planOrder()
 if(screen==='tools')openCatalogue()
 if(screen==='script'&&host&&!learning){workspace='config';paintStudio();inspect();openScript(true)}
 if(screen==='sample'&&host&&!learning){workspace='config';paintStudio();inspect();packageDesk(true)}
 return
 }
 if(!await obr.scene.isReady()){note('等待场景');return}
 let [role,all,pid,m,cid]=await Promise.all([obr.player.getRole(),obr.scene.items.getItems(),obr.player.getId(),obr.scene.getMetadata(),obr.player.getConnectionId(),exchange.connect()])
 if(id!==epoch)return
 playerId=pid;connection=cid
 host=role==='GM';if(pid&&obr.room.id)uid=obr.room.id+'/'+pid;loadBook();clues.start()
 if(host&&all.some(it=>it.metadata?.[marker]===true))try{await retireLegacyLabels(obr.scene.items,all,id)}catch{note('旧版结果未能清理')}
 try{const local=await obr.scene.local.getItems()
 await retireLegacyLabels(obr.scene.local,local,id)
 let stale=local.filter(x=>x.metadata?.[spawnTag]===true||x.type==='CURVE'&&x.metadata?.[tag]===true)
 if(stale.length)await obr.scene.local.deleteItems(stale.map(x=>x.id))}catch{}
 if(id!==epoch)return
 await tactical.grid();if(id!==epoch)return
 sceneItems(all);note(host?'编队后点地图棋子，选招再点敌人':'等待主持人发布编队')
 music.receive(m);readShow(m,true);apply(m);restorePlayhead();mapArrows.start()
 obr.player.getSelection().then(ids=>{if(epoch===id&&!lastSelected)mapSelect(ids)}).catch(()=>{})
 unsub=obr.scene.onMetadataChange(meta=>{if(epoch===id){music.receive(meta);readShow(meta);apply(meta)}})
 }catch(e){note('场景读取失败 · '+e.message)}
 }
 $('assign').onclick=chooser;$('mine').onclick=personal
 $('saveTeam').onclick=()=>publish().catch(e=>note(e.message))
 $('live').onchange=()=>{clearTimeout(timer);if($('live').checked)publish().catch(e=>note(e.message))}
 function toggleClashMap(){
 preview=!preview
 $('lines').title=preview?'隐藏地图箭头':'显示地图箭头'
 $('lines').setAttribute('aria-pressed',String(preview))
 if(!preview)endArrow()
 openGraph?.paintToggle()
 syncClashMap()
 }
 $('lines').onclick=toggleClashMap
 $('practice').onclick=()=>play(false);$('settle').onclick=()=>play(true)
 $('removeMarks').textContent='收起播报'
 $('removeMarks').onclick=()=>marks(true).then(()=>note('已收起本机结果，战报保留')).catch(e=>note(e.message))
 $('removeMarks').textContent='收起结果'
 $('recap').onclick=()=>{
 let area=box('最近一轮 · 公开结果')
 for(let l of state.log)area.append(clashReportRow(reportEntry(l)))
 if(!state.log.length){area.textContent='暂无结算';return}
 let msg=['【外境 · 第 '+state.round+' 轮】',...state.log.map((l,j)=>(j+1)+'. '+report(l))].join('\n')
 let copy=act('复制 QQ 战报',async()=>{
 try{await navigator.clipboard.writeText(msg);copy.textContent='已复制，可粘贴到 QQ'}
 catch{let field=document.createElement('textarea');field.readOnly=true;field.value=msg;area.append(field);field.select();copy.textContent='请按 Ctrl+C 复制';copy.disabled=true}
 })
 copy.className='wj-seal-pill'
 area.append(copy)
 }
 if(offline){$('removeMarks').hidden=true;$('saveTeam').textContent='本机保存';$('settle').textContent='本机结算';$('live').parentNode.hidden=true;$('lines').hidden=true}
 else{
 obr.scene.items.onChange(sceneItems);obr.scene.onReadyChange(init)
 
 }
 $('backPair').textContent=offline?'返回轮战':'双人模式'
 $('backPair').onclick=()=>{if(arena){location.search='?team';return}stopReel();orders.clear();root.hidden=true;syncClashMap();fronts?.set(null);stage.vitals?.([]);stage.announce?.();stage.report?.([]);stage.climate(null);stage.stop();legacy.hidden=false}
 let go=act('群战',()=>{if(offline)seek(t,false);legacy.hidden=true;root.hidden=false;climate();render()})
 ;(offline?document.querySelector('.tools'):legacy.querySelector('.top')).append(go)
 legacy.hidden=true;init()
}





'use strict'
const KEY='cn.westmarch.clash/board'
function attachRoom(OBR,buildLabel){
 let seen='',unsub,epoch=0
 const button=$('obr')
 button.hidden=false
 async function gm(){if(await OBR.player.getRole()!=='GM')throw Error('仅主持人可以同步编排')}
 function receive(meta){
 let data=meta[KEY]
 if(!data||data.stamp===seen)return
 try{
 restore(data.state);seen=data.stamp;if($('binding')&&!$('binding').hidden){$('binding').hidden=true;document.querySelector('main').hidden=false}
 if(data.start){let elapsed=Math.max(0,Date.now()-data.start);$('speed').value='1';seek(elapsed,true)}
 closePanel();message('已读取房间战图')
 }catch(e){message('房间数据不兼容')}
 }
 async function watch(){
 let id=++epoch
 unsub?.();unsub=null;seen=''
 if(!await OBR.scene.isReady()||id!==epoch){message('等待场景');return}
 unsub=OBR.scene.onMetadataChange(receive)
 let m=await OBR.scene.getMetadata()
 if(id===epoch)receive(m)
 }
 async function pull(){
 await gm()
 let sel=await OBR.player.getSelection()||[]
 let tokens=(await OBR.scene.items.getItems()).filter(it=>it.type==='IMAGE'&&it.layer==='CHARACTER'&&it.visible&&(!sel.length||sel.includes(it.id)))
 if(tokens.length!==6)throw Error('请在地图上选择六枚可见的角色棋子')
 // Left and right groups are mapped independently, top to bottom.
 tokens.sort((a,b)=>a.position.x-b.position.x)
 tokens=[0,3].flatMap(k=>tokens.slice(k,k+3).sort((a,b)=>a.position.y-b.position.y))
 let xs=tokens.map(it=>it.position.x),ys=tokens.map(it=>it.position.y)
 let fit=(v,arr,size,pad)=>Math.min(...arr)===Math.max(...arr)?size/2:pad+(v-Math.min(...arr))*(size-2*pad)/(Math.max(...arr)-Math.min(...arr))
 let used=new Set()
 let updated=tokens.map((it,i)=>{
 let idx=people.findIndex(p=>p.token===it.id)
 if(idx<0||Math.floor(idx/3)!==Math.floor(i/3))idx=i
 used.add(idx)
 let p=people[idx],src=it.image.url
 if(!/^https:\/\//.test(src))src=''
 return {...p,name:(it.text?.plainText||it.name||p.name).trim().slice(0,8),src,token:it.id,x:fit(xs[i],xs,W,132),y:fit(ys[i],ys,B,100)}
 })
 if(used.size!==6)throw Error('棋子与已绑定席位冲突，请重新打开白板后导入')
 let mapping=updated.map(p=>people.findIndex(x=>x.token===p.token))
 if(mapping.every((idx,i)=>idx>=0&&Math.floor(idx/3)===Math.floor(i/3)))updated=mapping.map((_,i)=>updated[mapping.indexOf(i)])
 people=updated;home();loadEvents(events.map(e=>({...e,mods:e.ids.map(id=>people[id].mod)})))
 message('已导入六枚棋子 · 请核对阵营和加值');closePanel()
 }
 async function markers(clear){
 await gm()
 const all=await OBR.scene.items.getItems(),tag=KEY+'/marker'
 const prior=all.filter(it=>it.type==='LABEL'&&it.metadata?.[tag]===true).map(it=>it.id)
 if(clear){
 if(prior.length)await OBR.scene.items.deleteItems(prior)
 message('已清除轮战标签');closePanel();return
 }
 const done=events.filter((_,j)=>t>=j*D+H)
 if(!done.length)throw Error('请至少结算一场再标记')
 const labels=people.flatMap((p,id)=>{
 let e=done.findLast(ev=>ev.ids.includes(id))
 if(!e)return []
 let token=all.find(it=>it.id===p.token&&it.visible&&it.layer==='CHARACTER')
 if(!token)throw Error('请先从当前场景读取六枚棋子，确认棋子可见')
 let k=e.ids.indexOf(id),state=e.win<0?'平局':e.win===k?'胜出':'打断'
 let label=buildLabel().plainText(equation(e,k,H)+'  '+state)
 .position({x:token.position.x,y:token.position.y+76}).attachedTo(token.id)
 .fontSize(20).fillColor(C[k]).backgroundColor('#17110e').backgroundOpacity(.94)
 .metadata({[tag]:true}).build()
 return [label]
 })
 await OBR.scene.items.addItems(labels)
 if(prior.length)await OBR.scene.items.deleteItems(prior)
 message('已在棋子旁标记最近一次结果');closePanel()
 }
 async function publish(){
 await gm()
 let state=structuredClone(snapshot())
 if(state.people.some(p=>p.src.startsWith('data:'))||state.paper.startsWith('data:'))throw Error('本地图片只用于单机存档。房间请使用默认底图和默认或平台头像')
 state.t=0
 let payload={state,stamp:crypto.randomUUID(),start:Date.now()}
 if(new TextEncoder().encode(JSON.stringify(payload)).length>14500)throw Error('轨迹过长，请撤去部分标绘')
 seen=payload.stamp
 await OBR.scene.setMetadata({[KEY]:payload})
 seen='';receive({[KEY]:payload})
 }
 button.onclick=async()=>{
 try{
 if(!await OBR.scene.isReady())throw Error('请先打开 Owlbear 场景')
 let host=await OBR.player.getRole()==='GM'
 panel('Owlbear Rodeo','<p>房间中的扩展窗口共享同一套战图。同步会替换当前编排，并向全房间公开全部骰面。手动暂停和回看只影响自己。</p>'+(host?'<p>选六枚可见角色，按左右各三枚分队，各队从上到下对应席位。导入只读取棋子，不会移动原图。</p><button id="pull">读取所选棋子</button><button id="push" class="primary">发布并开战</button>':'')+'<button id="fetch">读取房间进度</button>')
 let guard=fn=>()=>fn().catch(e=>alert(e.message))
 if(host){
 $('pull').onclick=guard(pull);$('push').onclick=guard(publish)
 if(buildLabel){
 let p=document.createElement('p');p.textContent='以下操作会更新原地图上所有人可见的轮战标签。只替换本扩展创建的标签。';$('content').append(p)
 for(let clear of [false,true]){
 let b=document.createElement('button');b.textContent=clear?'清除轮战标签':'标记已结算结果';b.onclick=guard(()=>markers(clear));$('content').append(b)
 }
 }
 }
 $('fetch').onclick=guard(async()=>{let m=await OBR.scene.getMetadata();if(!m[KEY])throw Error('主持人尚未发布');seen='';receive(m)})
 }catch(e){message(e.message)}
 }
 OBR.scene.onReadyChange(()=>watch().catch(e=>message(e.message)))
 watch().catch(e=>message(e.message))
}
function previewMap(obr,curve,root,bound){
 const tag='cn.westmarch.clash/preview-v1',local=obr.scene.local
 const box=document.createElement('div')
 box.id='aim'
 box.innerHTML=`<button id="preview" aria-pressed="false">地图预览</button>
 <select id="aimDir" aria-label="箭头方向"><option value="both">双向拼点</option><option value="a">甲 → 乙</option><option value="b">乙 → 甲</option></select>
 <label>弧度 <input type="range" min="-100" max="100" step="2" value="32" id="bend"></label>
 <button id="straight">拉直</button><button id="small">收窄面板</button><span id="aimNote" role="status">仅自己可见</span>`
 $('sides').after(box)
 const note=s=>$('aimNote').textContent=s
 let on=false,compact=false,dirty=false,running=false,version=0,old=null,serial=''
 function parts(a,b){
 let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)
 if(d<1)return []
 let h=Number($('bend').value)/100*Math.min(680,Math.max(190,d))
 let at=u=>({x:a.x+dx*u+dy/d*h*4*u*(1-u),y:a.y+dy*u-dx/d*h*4*u*(1-u)})
 let mode=$('aimDir').value,paths=[]
 let cut=Math.min(.23,54/Math.hypot(d,4*h))
 function branch(u,v,color){
 let points=Array.from({length:29},(_,i)=>at(u+(v-u)*i/28))
 let end=at(v),prev=at(v-(v-u)/50),r=Math.atan2(end.y-prev.y,end.x-prev.x)
 let size=Math.min(30,Math.max(8,Math.hypot(d,h)*.092))
 let wing=j=>({x:end.x-size*Math.cos(r+j*.45),y:end.y-size*Math.sin(r+j*.45)})
 paths.push({points,color,width:5},{points:[wing(-1),end,wing(1)],color,width:7})
 }
 if(mode==='both'){branch(cut,.48,'#ffbf49');branch(1-cut,.52,'#ff6445')}
 else if(mode==='a')branch(cut,1-cut,'#ffbf49')
 else branch(1-cut,cut,'#ff6445')
 return [true,false].flatMap(shadow=>paths.map(({points,color,width})=>curve().name('外境 · 本地指向').layer('POINTER').locked(true).metadata({[tag]:true}).points(points).tension(0).closed(false).fillOpacity(0).strokeWidth(width+(shadow?4:0)).strokeColor(shadow?'#190f08':color).strokeOpacity(shadow?.9:1).build()))
 }
 async function sync(){
 let v=version
 if(!old){
 if(!await obr.scene.isReady())return
 const list=await local.getItems()
 if(v!==version)return
 old=list.filter(it=>it.type==='CURVE'&&it.metadata?.[tag]===true)
 }
 let pair=bound(),ok=on&&pair.every(Boolean)&&pair[0].id!==pair[1].id&&!root.hidden
 let signature=ok?JSON.stringify([pair.map(p=>[p.id,p.position]),$('aimDir').value,$('bend').value]):'-'
 if(serial===signature)return
 let next=ok?parts(pair[0].position,pair[1].position):[]
 if(old.length!==next.length){
 if(old.length)await local.deleteItems(old.map(it=>it.id))
 if(v!==version)return
 old=[]
 if(next.length)await local.addItems(next)
 }else if(next.length){
 next.forEach((item,k)=>item.id=old[k].id)
 await local.updateItems(old,items=>{items.forEach((it,k)=>{it.points=next[k].points;it.style=next[k].style})})
 }
 if(v!==version)return
 old=next;serial=signature
 note(!on?'仅自己可见':!ok?'请选择两枚棋子':!next.length?'棋子重叠，请移开一枚':'地图预览中 · 仅自己可见')
 }
 async function update(){
 dirty=true;if(running)return
 running=true
 try{while(dirty){dirty=false;await sync()}}
 catch(e){old=null;serial='';note('预览失败 · '+(e.message||String(e)))}
 finally{running=false}
 }
 function toggle(v){
 on=v;$('preview').classList.toggle('active',on);$('preview').setAttribute('aria-pressed',String(on));$('preview').textContent=on?'关闭预览':'地图预览';serial='';update()
 }
 $('preview').onclick=()=>toggle(!on)
 $('straight').onclick=()=>{$('bend').value=0;update()}
 $('bend').oninput=$('aimDir').onchange=update
 $('small').onclick=async()=>{
 compact=!compact;root.classList.toggle('narrow',compact);$('small').textContent=compact?'展开面板':'收窄面板'
 try{await obr.action.setWidth(compact?420:1050);await obr.action.setHeight(compact?465:680)}catch{note('当前窗口不支持自动调整大小')}
 }
 obr.scene.onReadyChange(ready=>{version++;old=null;serial='';if(ready)toggle(false)})
 new MutationObserver(()=>{if(root.hidden){toggle(false);if(compact)$('small').click()}}).observe(root,{attributes:true,attributeFilter:['hidden']})
 window.addEventListener('pagehide',()=>{if(old?.length)local.deleteItems(old.map(it=>it.id)).catch(()=>{})})
 update()
 return update
}
function startMap(obr,buildLabel,curve){
 const root=$('binding'), key='cn.westmarch.clash/pair-v1'
 root.innerHTML=`<div class="top"><b>外 境　 /　地图拼点</b><button id="refresh">重新读取</button><button id="six">三对三轮战</button></div>
 <p id="count">等待读取场景…</p>
 <div id="sides"></div><canvas id="duel" width="1800" height="460"></canvas>
 <p id="report" role="status"></p><div class="top"><button id="fight" class="primary" disabled>拼点并标记到地图</button><button id="retry">本地试掷</button><button id="erase">清除本扩展的双人标签</button></div>
 <p>选中两枚地图棋子后打开扩展，或直接从上方列表选择。以棋子 ID 绑定，拖动后标签随行。正式拼点将向房间写入公开结果，不更改原棋子。</p>`
 const ids=[0,1],ctx=$('duel').getContext('2d')
 for(let i of ids){
 let d=document.createElement('section')
 d.innerHTML='<img hidden alt=""><div><b>'+['甲方','乙方'][i]+'</b>　<span></span><br><select aria-label="棋子"></select><br>加值 <input aria-label="加值" type="number" min="-99" max="99" value="0"></div>'
 $('sides').append(d)
 }
 const cards=[...$('sides').children],sels=cards.map(s=>s.querySelector('select')),mods=cards.map(s=>s.querySelector('input'))
 let tokens=[],host=false,busy=false,gen=0,lastSel='',useSelection=true
 const say=s=>$('report').textContent=s
 const valid=it=>it.type==='IMAGE'&&it.visible!==false&&it.layer!=='MAP'&&it.layer!=='FOG'
 const name=it=>it.text?.plainText?.trim()||it.name||'未命名'
 const bound=()=>sels.map(s=>tokens.find(v=>v.id===s.value))
 const redraw=previewMap(obr,curve,root,bound)
 function show(){
 redraw()
 let pair=bound(),ok=pair.every(Boolean)&&pair[0].id!==pair[1].id
 $('fight').disabled=!host||!ok||busy;$('erase').disabled=!host||busy;$('retry').disabled=!ok||busy
 $('six').disabled=busy
 for(let i of ids){
 let it=pair[i],pic=cards[i].querySelector('img')
 cards[i].querySelector('span').textContent=it?'已绑定 · '+it.id.slice(-6):'未选择'
 let url=it?.image?.url
 if(url&&/^https:\/\//.test(url)){if(pic.getAttribute('src')!==url)pic.src=url;pic.hidden=false;pic.onerror=()=>pic.hidden=true}else pic.hidden=true
 sels[i].disabled=mods[i].disabled=busy
 }
 }
 function reset(){ctx.clearRect(0,0,1800,330);say('请选择两枚不同棋子。金色与红色表示本次对阵的两方。')}
 for(let i of ids){
 sels[i].onchange=()=>{useSelection=false;mods[i].value=0;reset();show()}
 mods[i].oninput=()=>reset()
 }
 async function read(force=false){
 if(busy)return
 const version=++gen
 try{
 if(!await obr.scene.isReady()){tokens=[];show();$('count').textContent='尚未打开场景';return}
 const [all,sel,role]=await Promise.all([obr.scene.items.getItems(),obr.player.getSelection(),obr.player.getRole()])
 if(busy||gen!==version)return
 host=role==='GM'
 let before=sels.map(s=>s.value)
 tokens=all.filter(valid).sort((a,b)=>a.position.x-b.position.x)
 let selected=tokens.filter(it=>sel?.includes(it.id))
 let sig=selected.map(it=>it.id).sort().join('|')
 if(force||sig!==lastSel&&selected.length===2)useSelection=true
 lastSel=sig
 let pair=useSelection&&selected.length===2?selected.map(it=>it.id):before
 if(!force&&pair.every(x=>before.includes(x)))pair=before
 if(tokens.length===2&&!pair.some(Boolean))pair=tokens.map(it=>it.id)
 for(let i of ids){
 let s=sels[i];s.replaceChildren(new Option('选择地图棋子',''))
 for(let it of tokens)s.add(new Option(name(it).slice(0,24)+' · '+it.id.slice(-6),it.id))
 s.value=pair[i]||''
 if(before[i]!==s.value){mods[i].value=0;reset()}
 }
 $('count').textContent='已连接 Owlbear　 /　'+(host?'主持人':'玩家 · 仅本地试掷')+'　 /　可用棋子 '+tokens.length+'　 /　选中 '+selected.length
 show()
 }catch(err){tokens=[];show();say('读取场景失败：'+err.message)}
 }
 function paint(e,age){
 ctx.setTransform(2,0,0,2,0,0);ctx.fillStyle='#110e0b';ctx.fillRect(0,0,900,165)
 for(let i of ids){
 let X=i?675:225,loss=e.win===1-i&&age>=1480
 for(let k=0;k<3;k++){
 let x=X+(k-1)*88;ctx.save()
 if(loss){
 ctx.translate(x,57);ctx.scale(.84,.84)
 shatter(0,0,e.pools[i][k],i,clamp((age-1480)/400))
 }else{
 if(age>=600&&!e.keep[i].includes(k))ctx.globalAlpha=.35
 die(x,57,59,e.pools[i][k],i,(1-clamp(age/(450+65*k)))**2)
 if(age>=600&&e.keep[i].includes(k)){ctx.strokeStyle=C[i];ctx.lineWidth=2;ctx.strokeRect(x-35,22,70,70)}
 }
 ctx.restore()
 }
 text(equation(e,i,age),X,128,24,C[i])
 }
 text(age<1480?'VS':(['>','<'][e.win]||'='),450,74,36,gold)
 }
 async function clear(){
 let all=await obr.scene.items.getItems()
 let old=all.filter(it=>it.type==='LABEL'&&it.metadata?.[key]===true).map(it=>it.id)
 if(old.length)await obr.scene.items.deleteItems(old)
 say('已清除 '+old.length+' 枚双人拼点标签')
 }
 async function fight(write){
 if(busy)return
 let pair=bound(),m=mods.map(s=>s.valueAsNumber)
 if(!pair.every(Boolean)||pair[0].id===pair[1].id)return
 if(m.some(v=>!Number.isInteger(v)||Math.abs(v)>99)){say('加值应为 −99 至 99 的整数');return}
 busy=true;show()
 try{
 let e=resolve({ids:[0,3],mods:m,pools:ids.map(()=>ids.concat(2).map(()=>1+Math.floor(Math.random()*6)))})
 say(pair.map(name).join('　VS　'))
 await runTray(ctx,e)
 let result=e.win<0?'平局 · 双方保留':name(pair[e.win])+' 胜出，'+name(pair[1-e.win])+' 行动打断'
 say(result+'　·　本地结果')
 if($('preview').getAttribute('aria-pressed')==='true')$('preview').click()
 if(!write)return
 if(await obr.player.getRole()!=='GM')throw Error('只有主持人可以写入')
 let all=await obr.scene.items.getItems()
 let labels=pair.map((p,i)=>{
 let token=all.find(v=>v.id===p.id&&valid(v))
 if(!token)throw Error('棋子已移除或隐藏')
 let state=e.win===-1?'平局':e.win===i?'胜出':'打断'
 return buildLabel().plainText(equation(e,i,2000)+'  '+state)
 .position({x:token.position.x,y:token.position.y-78}).attachedTo(token.id)
 .fontSize(20).fillColor(C[i]).backgroundColor('#17110e').backgroundOpacity(.94)
 .metadata({[key]:true}).build()
 })
 let prev=all.filter(it=>it.type==='LABEL'&&it.metadata?.[key]===true&&pair.some(p=>p.id===it.attachedTo)).map(it=>it.id)
 await obr.scene.items.addItems(labels)
 say(result+'　·　已写入地图')
 if(prev.length)await obr.scene.items.deleteItems(prev)
 }catch(err){say('地图操作失败 · '+err.message)}
 finally{busy=false;show();read()}
 }
 $('refresh').onclick=()=>read(true)
 $('fight').onclick=()=>fight(true);$('retry').onclick=()=>fight(false)
 $('erase').onclick=()=>clear().catch(e=>say(e.message))
 $('six').onclick=()=>{root.hidden=true;document.querySelector('main').hidden=false;message('三对三模式 · 在房间菜单中导入六枚角色')}
 let back=document.createElement('button');back.textContent='地图拼点';back.onclick=()=>{seek(t,false);document.querySelector('main').hidden=true;root.hidden=false;read(true)}
 document.querySelector('.tools').prepend(back)
 let timer;function update(){if(!timer)timer=setTimeout(()=>{timer=null;read()},85)}
 obr.player.onChange(update);obr.scene.items.onChange(update);obr.scene.onReadyChange(update)
 reset();read(true)
}

if(floatKey)detachedLeft()
else if(ordersKey)ordersWindow()
else if(stageToken)stageWindow()
else if(dockToken)rightWindow()
else if(window.parent!==window&&new URLSearchParams(location.search).has('obrref')){
 const root=document.createElement('article')
 root.id='binding'
 document.body.prepend(root)
 document.querySelector('main').hidden=true
 function wait(msg){
 root.innerHTML='<h2>外境 · 地图拼点</h2><p></p><button>重新连接</button>'
 root.querySelector('p').textContent=msg
 root.querySelector('button').onclick=()=>location.reload()
 }
 wait('正在连接 Owlbear · 本机版 3.16.0')
 let timer=setTimeout(()=>wait('未收到 Owlbear 房间握手，请刷新整个房间页面。'),7000)
 try{
 const {OBR,buildLabel,buildCurve,buildImage,buildEffect}=localSDK()
 OBR.onReady(()=>{clearTimeout(timer);try{startMap(OBR,buildLabel,buildCurve);attachRoom(OBR,buildLabel);squad(OBR,buildLabel,buildCurve,root,buildImage,buildEffect)}catch(err){wait(err.message)}})
 }catch(err){clearTimeout(timer);wait(err.message)}
}


if(window.parent===window&&location.search.includes('team'))squad(null,null,null,document.querySelector('main'))

/* @owlbear-rodeo/sdk 3.1.0 via https://esm.sh/@owlbear-rodeo/sdk@3.1.0/es2022/sdk.bundle.mjs (2026-12-15) 
MIT License

Copyright (c) Owlbear Rodeo

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
function localSDK(){
/* esm.sh - @owlbear-rodeo/sdk@3.1.0 */
var be=class{__unenv__=!0;_currentStore;_enterStore;_enabled=!0;getStore(){return this._currentStore??this._enterStore}disable(){this._enabled=!1}enable(){this._enabled=!0}enterWith(t){this._enterStore=t}run(t,e,...s){this._currentStore=t;let i=e(...s);return this._currentStore=void 0,i}exit(t,...e){let s=this._currentStore;this._currentStore=void 0;let i=t(...e);return this._currentStore=s,i}static snapshot(){throw new Error("[unenv] `AsyncLocalStorage.snapshot` is not implemented!")}},rn=globalThis.AsyncLocalStorage||be,Me=Symbol("init"),Le=Symbol("before"),we=Symbol("after"),Pe=Symbol("destroy"),De=Symbol("promiseResolve"),on=class{__unenv__=!0;_enabled=!1;_callbacks={};constructor(t={}){this._callbacks=t}enable(){return this._enabled=!0,this}disable(){return this._enabled=!1,this}get[Me](){return this._callbacks.init}get[Le](){return this._callbacks.before}get[we](){return this._callbacks.after}get[Pe](){return this._callbacks.destroy}get[De](){return this._callbacks.promiseResolve}};var ke=function(){return 0};var ln=Object.assign(Object.create(null),{NONE:0,DIRHANDLE:1,DNSCHANNEL:2,ELDHISTOGRAM:3,FILEHANDLE:4,FILEHANDLECLOSEREQ:5,BLOBREADER:6,FSEVENTWRAP:7,FSREQCALLBACK:8,FSREQPROMISE:9,GETADDRINFOREQWRAP:10,GETNAMEINFOREQWRAP:11,HEAPSNAPSHOT:12,HTTP2SESSION:13,HTTP2STREAM:14,HTTP2PING:15,HTTP2SETTINGS:16,HTTPINCOMINGMESSAGE:17,HTTPCLIENTREQUEST:18,JSSTREAM:19,JSUDPWRAP:20,MESSAGEPORT:21,PIPECONNECTWRAP:22,PIPESERVERWRAP:23,PIPEWRAP:24,PROCESSWRAP:25,PROMISE:26,QUERYWRAP:27,QUIC_ENDPOINT:28,QUIC_LOGSTREAM:29,QUIC_PACKET:30,QUIC_SESSION:31,QUIC_STREAM:32,QUIC_UDP:33,SHUTDOWNWRAP:34,SIGNALWRAP:35,STATWATCHER:36,STREAMPIPE:37,TCPCONNECTWRAP:38,TCPSERVERWRAP:39,TCPWRAP:40,TTYWRAP:41,UDPSENDWRAP:42,UDPWRAP:43,SIGINTWATCHDOG:44,WORKER:45,WORKERHEAPSNAPSHOT:46,WRITEWRAP:47,ZLIB:48,CHECKPRIMEREQUEST:49,PBKDF2REQUEST:50,KEYPAIRGENREQUEST:51,KEYGENREQUEST:52,KEYEXPORTREQUEST:53,CIPHERREQUEST:54,DERIVEBITSREQUEST:55,HASHREQUEST:56,RANDOMBYTESREQUEST:57,RANDOMPRIMEREQUEST:58,SCRYPTREQUEST:59,SIGNREQUEST:60,TLSWRAP:61,VERIFYREQUEST:62}),Ge=100,Ue=class{__unenv__=!0;type;_asyncId;_triggerAsyncId;constructor(t,e=ke()){this.type=t,this._asyncId=-1*Ge++,this._triggerAsyncId=typeof e=="number"?e:e?.triggerAsyncId}static bind(t,e,s){return new gt(e??"anonymous").bind(t)}bind(t,e){let s=(...i)=>this.runInAsyncScope(t,e,...i);return s.asyncResource=this,s}runInAsyncScope(t,e,...s){return t.apply(e,s)}emitDestroy(){return this}asyncId(){return this._asyncId}triggerAsyncId(){return this._triggerAsyncId}},gt=globalThis.AsyncResource||Ue;function We(t){return new Error(`[unenv] ${t} is not implemented yet!`)}function Ct(t){return Object.assign(()=>{throw We(t)},{__unenv__:!0})}var F=10,Ve=Object.getPrototypeOf(Object.getPrototypeOf(async function*(){}).prototype),ne=(t,e)=>t,Y=Error,He=Error,G=Error,ut=Error,je=Error,Rt=Symbol.for("nodejs.rejection"),w=Symbol.for("kCapture"),Ot=Symbol.for("events.errorMonitor"),j=Symbol.for("shapeMode"),ht=Symbol.for("events.maxEventTargetListeners"),Fe=Symbol.for("kEnhanceStackBeforeInspector"),Ye=Symbol.for("nodejs.watermarkData"),Tt=Symbol.for("kEventEmitter"),k=Symbol.for("kAsyncResource"),ze=Symbol.for("kFirstEventParam"),Bt=Symbol.for("kResistStopPropagation"),Zt=Symbol.for("events.maxEventTargetListenersWarned"),xt=class J{_events=void 0;_eventsCount=0;_maxListeners=F;[w]=!1;[j]=!1;static captureRejectionSymbol=Rt;static errorMonitor=Ot;static kMaxEventTargetListeners=ht;static kMaxEventTargetListenersWarned=Zt;static usingDomains=!1;static get on(){return $e}static get once(){return Xe}static get getEventListeners(){return Ze}static get getMaxListeners(){return qe}static get addAbortListener(){return re}static get EventEmitterAsyncResource(){return Ke}static get EventEmitter(){return J}static setMaxListeners(e=F,...s){if(s.length===0)F=e;else for(let i of s)if(le(i))i[ht]=e,i[Zt]=!1;else if(typeof i.setMaxListeners=="function")i.setMaxListeners(e);else throw new G("eventTargets",["EventEmitter","EventTarget"],i)}static listenerCount(e,s){if(typeof e.listenerCount=="function")return e.listenerCount(s);J.prototype.listenerCount.call(e,s)}static init(){throw new Error("EventEmitter.init() is not implemented.")}static get captureRejections(){return this[w]}static set captureRejections(e){this[w]=e}static get defaultMaxListeners(){return F}static set defaultMaxListeners(e){F=e}constructor(e){this._events===void 0||this._events===Object.getPrototypeOf(this)._events?(this._events={__proto__:null},this._eventsCount=0,this[j]=!1):this[j]=!0,this._maxListeners=this._maxListeners||void 0,e?.captureRejections?this[w]=!!e.captureRejections:this[w]=J.prototype[w]}setMaxListeners(e){return this._maxListeners=e,this}getMaxListeners(){return It(this)}emit(e,...s){let i=e==="error",r=this._events;if(r!==void 0)i&&r[Ot]!==void 0&&this.emit(Ot,...s),i=i&&r.error===void 0;else if(!i)return!1;if(i){let o;if(s.length>0&&(o=s[0]),o instanceof Error){try{let a={};Error.captureStackTrace?.(a,J.prototype.emit),Object.defineProperty(o,Fe,{__proto__:null,value:Function.prototype.bind(ts,this,o,a),configurable:!0})}catch{}throw o}let h;try{h=ne(o)}catch{h=o}let c=new He(h);throw c.context=o,c}let n=r[e];if(n===void 0)return!1;if(typeof n=="function"){let o=n.apply(this,s);o!=null&&te(this,o,e,s)}else{let o=n.length,h=Nt(n);for(let c=0;c<o;++c){let a=h[c].apply(this,s);a!=null&&te(this,a,e,s)}}return!0}addListener(e,s){return ee(this,e,s,!1),this}on(e,s){return this.addListener(e,s)}prependListener(e,s){return ee(this,e,s,!0),this}once(e,s){return this.on(e,se(this,e,s)),this}prependOnceListener(e,s){return this.prependListener(e,se(this,e,s)),this}removeListener(e,s){let i=this._events;if(i===void 0)return this;let r=i[e];if(r===void 0)return this;if(r===s||r.listener===s)this._eventsCount-=1,this[j]?i[e]=void 0:this._eventsCount===0?this._events={__proto__:null}:(delete i[e],i.removeListener&&this.emit("removeListener",e,r.listener||s));else if(typeof r!="function"){let n=-1;for(let o=r.length-1;o>=0;o--)if(r[o]===s||r[o].listener===s){n=o;break}if(n<0)return this;n===0?r.shift():ns(r,n),r.length===1&&(i[e]=r[0]),i.removeListener!==void 0&&this.emit("removeListener",e,s)}return this}off(e,s){return this.removeListener(e,s)}removeAllListeners(e){let s=this._events;if(s===void 0)return this;if(s.removeListener===void 0)return arguments.length===0?(this._events={__proto__:null},this._eventsCount=0):s[e]!==void 0&&(--this._eventsCount===0?this._events={__proto__:null}:delete s[e]),this[j]=!1,this;if(arguments.length===0){for(let r of Reflect.ownKeys(s))r!=="removeListener"&&this.removeAllListeners(r);return this.removeAllListeners("removeListener"),this._events={__proto__:null},this._eventsCount=0,this[j]=!1,this}let i=s[e];if(typeof i=="function")this.removeListener(e,i);else if(i!==void 0)for(let r=i.length-1;r>=0;r--)this.removeListener(e,i[r]);return this}listeners(e){return ie(this,e,!0)}rawListeners(e){return ie(this,e,!1)}eventNames(){return this._eventsCount>0?Reflect.ownKeys(this._events):[]}listenerCount(e,s){let i=this._events;if(i!==void 0){let r=i[e];if(typeof r=="function")return s!=null?s===r||s===r.listener?1:0:1;if(r!==void 0){if(s!=null){let n=0;for(let o=0,h=r.length;o<h;o++)(r[o]===s||r[o].listener===s)&&n++;return n}return r.length}}return 0}},Ke=class extends xt{constructor(t){let e;typeof t=="string"?(e=t,t=void 0):e=t?.name||new.target.name,super(t),this[k]=new Qe(this,e,t)}emit(t,...e){if(this[k]===void 0)throw new Y("EventEmitterAsyncResource");let{asyncResource:s}=this;return Array.prototype.unshift(e,super.emit,this,t),Reflect.apply(s.runInAsyncScope,s,e)}emitDestroy(){if(this[k]===void 0)throw new Y("EventEmitterAsyncResource");this.asyncResource.emitDestroy()}get asyncId(){if(this[k]===void 0)throw new Y("EventEmitterAsyncResource");return this.asyncResource.asyncId()}get triggerAsyncId(){if(this[k]===void 0)throw new Y("EventEmitterAsyncResource");return this.asyncResource.triggerAsyncId()}get asyncResource(){if(this[k]===void 0)throw new Y("EventEmitterAsyncResource");return this[k]}},Qe=class extends gt{constructor(t,e,s){super(e,s),this[Tt]=t}get eventEmitter(){if(this[Tt]===void 0)throw new Y("EventEmitterReferencingAsyncResource");return this[Tt]}},$e=function(t,e,s={}){let i=s.signal;if(i?.aborted)throw new ut(void 0,{cause:i?.reason});let r=s.highWaterMark??s.highWatermark??Number.MAX_SAFE_INTEGER,n=s.lowWaterMark??s.lowWatermark??1,o=new Jt,h=new Jt,c=!1,a=null,l=!1,u=0,f=Object.setPrototypeOf({next(){if(u){let _=o.shift();return u--,c&&u<n&&(t.resume?.(),c=!1),Promise.resolve(At(_,!1))}if(a){let _=Promise.reject(a);return a=null,_}return l?I():new Promise(function(_,R){h.push({resolve:_,reject:R})})},return(){return I()},throw(_){if(!_||!(_ instanceof Error))throw new G("EventEmitter.AsyncIterator","Error",_);y(_)},[Symbol.asyncIterator](){return this},[Ye]:{get size(){return u},get low(){return n},get high(){return r},get isPaused(){return c}}},Ve),{addEventListener:E,removeAll:p}=is();E(t,e,s[ze]?d:function(..._){return d(_)}),e!=="error"&&typeof t.on=="function"&&E(t,"error",y);let O=s?.close;if(O?.length)for(let _ of O)E(t,_,I);let m=i?re(i,g):null;return f;function g(){y(new ut(void 0,{cause:i?.reason}))}function d(_){h.isEmpty()?(u++,!c&&u>r&&(c=!0,t.pause?.()),o.push(_)):h.shift().resolve(At(_,!1))}function y(_){h.isEmpty()?a=_:h.shift().reject(_),I()}function I(){m?.[Symbol.dispose](),p(),l=!0;let _=At(void 0,!0);for(;!h.isEmpty();)h.shift().resolve(_);return Promise.resolve(_)}},Xe=async function(t,e,s={}){let i=s?.signal;if(i?.aborted)throw new ut(void 0,{cause:i?.reason});return new Promise((r,n)=>{let o=l=>{typeof t.removeListener=="function"&&t.removeListener(e,h),i!=null&&tt(i,"abort",a),n(l)},h=(...l)=>{typeof t.removeListener=="function"&&t.removeListener("error",o),i!=null&&tt(i,"abort",a),r(l)},c={__proto__:null,once:!0,[Bt]:!0};St(t,e,h,c),e!=="error"&&typeof t.once=="function"&&t.once("error",o);function a(){tt(t,e,h),tt(t,"error",o),n(new ut(void 0,{cause:i?.reason}))}i!=null&&St(i,"abort",a,{__proto__:null,once:!0,[Bt]:!0})})},re=function(t,e){if(t===void 0)throw new G("signal","AbortSignal",t);let s;return t.aborted?queueMicrotask(()=>e()):(t.addEventListener("abort",e,{__proto__:null,once:!0,[Bt]:!0}),s=()=>{t.removeEventListener("abort",e)}),{__proto__:null,[Symbol.dispose](){s?.()}}},Ze=function(t,e){if(typeof t.listeners=="function")return t.listeners(e);if(le(t)){let s=t[kEvents].get(e),i=[],r=s?.next;for(;r?.listener!==void 0;){let n=r.listener?.deref?r.listener.deref():r.listener;i.push(n),r=r.next}return i}throw new G("emitter",["EventEmitter","EventTarget"],t)},qe=function(t){if(typeof t?.getMaxListeners=="function")return It(t);if(t?.[ht])return t[ht];throw new G("emitter",["EventEmitter","EventTarget"],t)},oe=2048,vt=oe-1,qt=class{bottom;top;list;next;constructor(){this.bottom=0,this.top=0,this.list=new Array(oe),this.next=null}isEmpty(){return this.top===this.bottom}isFull(){return(this.top+1&vt)===this.bottom}push(t){this.list[this.top]=t,this.top=this.top+1&vt}shift(){let t=this.list[this.bottom];return t===void 0?null:(this.list[this.bottom]=void 0,this.bottom=this.bottom+1&vt,t)}},Jt=class{head;tail;constructor(){this.head=this.tail=new qt}isEmpty(){return this.head.isEmpty()}push(t){this.head.isFull()&&(this.head=this.head.next=new qt),this.head.push(t)}shift(){let t=this.tail,e=t.shift();return t.isEmpty()&&t.next!==null&&(this.tail=t.next,t.next=null),e}};function le(t){return typeof t?.addEventListener=="function"}function te(t,e,s,i){if(t[w])try{let r=e.then;typeof r=="function"&&r.call(e,void 0,function(n){setTimeout(Je,0,t,n,s,i)})}catch(r){t.emit("error",r)}}function Je(t,e,s,i){if(typeof t[Rt]=="function")t[Rt](e,s,...i);else{let r=t[w];try{t[w]=!1,t.emit("error",e)}finally{t[w]=r}}}function It(t){return t._maxListeners===void 0?F:t._maxListeners}function ts(t,e){let s="";try{let{name:n}=this.constructor;n!=="EventEmitter"&&(s=` on ${n} instance`)}catch{}let i=`
Emitted 'error' event${s} at:
`,r=(e.stack||"").split(`
`).slice(1);return t.stack+i+r.join(`
`)}function ee(t,e,s,i){let r,n,o;if(n=t._events,n===void 0?(n=t._events={__proto__:null},t._eventsCount=0):(n.newListener!==void 0&&(t.emit("newListener",e,s.listener??s),n=t._events),o=n[e]),o===void 0)n[e]=s,++t._eventsCount;else if(typeof o=="function"?o=n[e]=i?[s,o]:[o,s]:i?o.unshift(s):o.push(s),r=It(t),r>0&&o.length>r&&!o.warned){o.warned=!0;let h=new je(`Possible EventEmitter memory leak detected. ${o.length} ${String(e)} listeners added to ${ne(t,{depth:-1})}. MaxListeners is ${r}. Use emitter.setMaxListeners() to increase limit`,{name:"MaxListenersExceededWarning",emitter:t,type:e,count:o.length});console.warn(h)}return t}function es(){if(!this.fired)return this.target.removeListener(this.type,this.wrapFn),this.fired=!0,arguments.length===0?this.listener.call(this.target):this.listener.apply(this.target,arguments)}function se(t,e,s){let i={fired:!1,wrapFn:void 0,target:t,type:e,listener:s},r=es.bind(i);return r.listener=s,i.wrapFn=r,r}function ie(t,e,s){let i=t._events;if(i===void 0)return[];let r=i[e];return r===void 0?[]:typeof r=="function"?s?[r.listener||r]:[r]:s?ss(r):Nt(r)}function Nt(t){switch(t.length){case 2:return[t[0],t[1]];case 3:return[t[0],t[1],t[2]];case 4:return[t[0],t[1],t[2],t[3]];case 5:return[t[0],t[1],t[2],t[3],t[4]];case 6:return[t[0],t[1],t[2],t[3],t[4],t[5]]}return Array.prototype.slice.call(t)}function ss(t){let e=Nt(t);for(let s=0;s<e.length;++s){let i=e[s].listener;typeof i=="function"&&(e[s]=i)}return e}function At(t,e){return{value:t,done:e}}function tt(t,e,s,i){if(typeof t.removeListener=="function")t.removeListener(e,s);else if(typeof t.removeEventListener=="function")t.removeEventListener(e,s,i);else throw new G("emitter","EventEmitter",t)}function St(t,e,s,i){if(typeof t.on=="function")i?.once?t.once(e,s):t.on(e,s);else if(typeof t.addEventListener=="function")t.addEventListener(e,s,i);else throw new G("emitter","EventEmitter",t)}function is(){let t=[];return{addEventListener(e,s,i,r){St(e,s,i,r),Array.prototype.push(t,[e,s,i,r])},removeAll(){for(;t.length>0;)Reflect.apply(tt,void 0,t.pop())}}}function ns(t,e){for(;e+1<t.length;e++)t[e]=t[e+1];t.pop()}var _n=Ct("node:events.setMaxListeners"),fn=Ct("node:events.listenerCount"),yn=Ct("node:events.init");var S=function(t,e,s,i){function r(n){return n instanceof s?n:new s(function(o){o(n)})}return new(s||(s=Promise))(function(n,o){function h(l){try{a(i.next(l))}catch(u){o(u)}}function c(l){try{a(i.throw(l))}catch(u){o(u)}}function a(l){l.done?n(l.value):r(l.value).then(h,c)}a((i=i.apply(t,e||[])).next())})},rs=class{constructor(t){this.messageBus=t}get id(){if(!this.messageBus.userId)throw Error("Unable to get user ID: not ready");return this.messageBus.userId}getSelection(){return S(this,void 0,void 0,function*(){let{selection:t}=yield this.messageBus.sendAsync("OBR_PLAYER_GET_SELECTION",{});return t})}select(t,e){return S(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_PLAYER_SELECT",{items:t,replace:e})})}deselect(t){return S(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_PLAYER_DESELECT",{items:t})})}getName(){return S(this,void 0,void 0,function*(){let{name:t}=yield this.messageBus.sendAsync("OBR_PLAYER_GET_NAME",{});return t})}setName(t){return S(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_PLAYER_SET_NAME",{name:t})})}getColor(){return S(this,void 0,void 0,function*(){let{color:t}=yield this.messageBus.sendAsync("OBR_PLAYER_GET_COLOR",{});return t})}setColor(t){return S(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_PLAYER_SET_COLOR",{color:t})})}getSyncView(){return S(this,void 0,void 0,function*(){let{syncView:t}=yield this.messageBus.sendAsync("OBR_PLAYER_GET_SYNC_VIEW",{});return t})}setSyncView(t){return S(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_PLAYER_SET_SYNC_VIEW",{syncView:t})})}getId(){return S(this,void 0,void 0,function*(){let{id:t}=yield this.messageBus.sendAsync("OBR_PLAYER_GET_ID",{});return t})}getRole(){return S(this,void 0,void 0,function*(){let{role:t}=yield this.messageBus.sendAsync("OBR_PLAYER_GET_ROLE",{});return t})}getMetadata(){return S(this,void 0,void 0,function*(){let{metadata:t}=yield this.messageBus.sendAsync("OBR_PLAYER_GET_METADATA",{});return t})}setMetadata(t){return S(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_PLAYER_SET_METADATA",{update:t})})}hasPermission(t){return S(this,void 0,void 0,function*(){if((yield this.getRole())==="GM")return!0;let{permissions:e}=yield this.messageBus.sendAsync("OBR_ROOM_GET_PERMISSIONS",{});return e.indexOf(t)>-1})}getConnectionId(){return S(this,void 0,void 0,function*(){let{connectionId:t}=yield this.messageBus.sendAsync("OBR_PLAYER_GET_CONNECTION_ID",{});return t})}onChange(t){let e=s=>{t(s.player)};return this.messageBus.send("OBR_PLAYER_SUBSCRIBE",{}),this.messageBus.on("OBR_PLAYER_EVENT_CHANGE",e),()=>{this.messageBus.send("OBR_PLAYER_UNSUBSCRIBE",{}),this.messageBus.off("OBR_PLAYER_EVENT_CHANGE",e)}}},os=rs,L=function(t,e,s,i){function r(n){return n instanceof s?n:new s(function(o){o(n)})}return new(s||(s=Promise))(function(n,o){function h(l){try{a(i.next(l))}catch(u){o(u)}}function c(l){try{a(i.throw(l))}catch(u){o(u)}}function a(l){l.done?n(l.value):r(l.value).then(h,c)}a((i=i.apply(t,e||[])).next())})},ls=class{constructor(t){this.messageBus=t}reset(){return L(this,void 0,void 0,function*(){let{transform:t}=yield this.messageBus.sendAsync("OBR_VIEWPORT_RESET",{});return t})}animateTo(t){return L(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_VIEWPORT_ANIMATE_TO",{transform:t})})}animateToBounds(t){return L(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_VIEWPORT_ANIMATE_TO_BOUNDS",{bounds:t})})}getPosition(){return L(this,void 0,void 0,function*(){let{position:t}=yield this.messageBus.sendAsync("OBR_VIEWPORT_GET_POSITION",{});return t})}setPosition(t){return L(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_VIEWPORT_SET_POSITION",{position:t})})}getScale(){return L(this,void 0,void 0,function*(){let{scale:t}=yield this.messageBus.sendAsync("OBR_VIEWPORT_GET_SCALE",{});return t})}setScale(t){return L(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_VIEWPORT_SET_SCALE",{scale:t})})}getWidth(){return L(this,void 0,void 0,function*(){let{width:t}=yield this.messageBus.sendAsync("OBR_VIEWPORT_GET_WIDTH",{});return t})}getHeight(){return L(this,void 0,void 0,function*(){let{height:t}=yield this.messageBus.sendAsync("OBR_VIEWPORT_GET_HEIGHT",{});return t})}transformPoint(t){return L(this,void 0,void 0,function*(){let{point:e}=yield this.messageBus.sendAsync("OBR_VIEWPORT_TRANSFORM_POINT",{point:t});return e})}inverseTransformPoint(t){return L(this,void 0,void 0,function*(){let{point:e}=yield this.messageBus.sendAsync("OBR_VIEWPORT_INVERSE_TRANSFORM_POINT",{point:t});return e})}},as=ls;function us(t){return typeof t.id=="string"}var ct,hs=new Uint8Array(16);function cs(){if(!ct&&(ct=typeof crypto<"u"&&crypto.getRandomValues&&crypto.getRandomValues.bind(crypto),!ct))throw new Error("crypto.getRandomValues() not supported. See https://github.com/uuidjs/uuid#getrandomvalues-not-supported");return ct(hs)}var A=[];for(let t=0;t<256;++t)A.push((t+256).toString(16).slice(1));function ds(t,e=0){return A[t[e+0]]+A[t[e+1]]+A[t[e+2]]+A[t[e+3]]+"-"+A[t[e+4]]+A[t[e+5]]+"-"+A[t[e+6]]+A[t[e+7]]+"-"+A[t[e+8]]+A[t[e+9]]+"-"+A[t[e+10]]+A[t[e+11]]+A[t[e+12]]+A[t[e+13]]+A[t[e+14]]+A[t[e+15]]}var _s=typeof crypto<"u"&&crypto.randomUUID&&crypto.randomUUID.bind(crypto),ae={randomUUID:_s};function fs(t,e,s){if(ae.randomUUID&&!e&&!t)return ae.randomUUID();t=t||{};let i=t.random||(t.rng||cs)();if(i[6]=i[6]&15|64,i[8]=i[8]&63|128,e){s=s||0;for(let r=0;r<16;++r)e[s+r]=i[r];return e}return ds(i)}var ve=fs,ys=class extends xt{constructor(t,e){super(),this.ready=!1,this.userId=null,this.ref=null,this.handleMessage=s=>{let i=s.data;if(s.origin===this.targetOrigin&&us(i)){if(i.id==="OBR_READY"){this.ready=!0;let r=i.data;this.ref=r.ref,this.userId=r.userId}this.emit(i.id,i.data)}},this.send=(s,i,r)=>{var n;if(!this.ref)throw Error("Unable to send message: not ready");(n=window.parent)===null||n===void 0||n.postMessage({id:s,data:i,ref:this.ref,nonce:r},this.targetOrigin)},this.sendAsync=(s,i,r=5e3)=>{let n=`_${ve()}`;return this.send(s,i,n),Promise.race([new Promise((o,h)=>{let c=this;function a(u){c.off(`${s}_RESPONSE${n}`,a),c.off(`${s}_ERROR${n}`,l),o(u)}function l(u){c.off(`${s}_RESPONSE${n}`,a),c.off(`${s}_ERROR${n}`,l),h(u)}this.on(`${s}_RESPONSE${n}`,a),this.on(`${s}_ERROR${n}`,l)}),...r>0?[new Promise((o,h)=>window.setTimeout(()=>h(new Error(`Message ${s} took longer than ${r}ms to get a result`)),r))]:[]])},this.roomId=e,this.targetOrigin=t,window.addEventListener("message",this.handleMessage),this.setMaxListeners(100)}destroy(){window.removeEventListener("message",this.handleMessage)}},Es=ys,ue=function(t,e,s,i){function r(n){return n instanceof s?n:new s(function(o){o(n)})}return new(s||(s=Promise))(function(n,o){function h(l){try{a(i.next(l))}catch(u){o(u)}}function c(l){try{a(i.throw(l))}catch(u){o(u)}}function a(l){l.done?n(l.value):r(l.value).then(h,c)}a((i=i.apply(t,e||[])).next())})},ms=class{constructor(t){this.messageBus=t}show(t,e){return ue(this,void 0,void 0,function*(){let{id:s}=yield this.messageBus.sendAsync("OBR_NOTIFICATION_SHOW",{message:t,variant:e});return s})}close(t){return ue(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_NOTIFICATION_CLOSE",{id:t})})}},ps=ms,z=function(t,e,s,i){function r(n){return n instanceof s?n:new s(function(o){o(n)})}return new(s||(s=Promise))(function(n,o){function h(l){try{a(i.next(l))}catch(u){o(u)}}function c(l){try{a(i.throw(l))}catch(u){o(u)}}function a(l){l.done?n(l.value):r(l.value).then(h,c)}a((i=i.apply(t,e||[])).next())})},gs=class{constructor(t){this.messageBus=t}getColor(){return z(this,void 0,void 0,function*(){let{color:t}=yield this.messageBus.sendAsync("OBR_SCENE_FOG_GET_COLOR",{});return t})}setColor(t){return z(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_SCENE_FOG_SET_COLOR",{color:t})})}getStrokeWidth(){return z(this,void 0,void 0,function*(){let{strokeWidth:t}=yield this.messageBus.sendAsync("OBR_SCENE_FOG_GET_STROKE_WIDTH",{});return t})}setStrokeWidth(t){return z(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_SCENE_FOG_SET_STROKE_WIDTH",{strokeWidth:t})})}getFilled(){return z(this,void 0,void 0,function*(){let{filled:t}=yield this.messageBus.sendAsync("OBR_SCENE_FOG_GET_FILLED",{});return t})}setFilled(t){return z(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_SCENE_FOG_SET_FILLED",{filled:t})})}onChange(t){let e=s=>{t(s.fog)};return this.messageBus.send("OBR_SCENE_FOG_SUBSCRIBE",{}),this.messageBus.on("OBR_SCENE_FOG_EVENT_CHANGE",e),()=>{this.messageBus.send("OBR_SCENE_FOG_UNSUBSCRIBE",{}),this.messageBus.off("OBR_SCENE_FOG_EVENT_CHANGE",e)}}},Os=gs,v=function(t,e,s,i){function r(n){return n instanceof s?n:new s(function(o){o(n)})}return new(s||(s=Promise))(function(n,o){function h(l){try{a(i.next(l))}catch(u){o(u)}}function c(l){try{a(i.throw(l))}catch(u){o(u)}}function a(l){l.done?n(l.value):r(l.value).then(h,c)}a((i=i.apply(t,e||[])).next())})},Ts=class{constructor(t){this.messageBus=t}getDpi(){return v(this,void 0,void 0,function*(){let{dpi:t}=yield this.messageBus.sendAsync("OBR_SCENE_GRID_GET_DPI",{});return t})}getScale(){return v(this,void 0,void 0,function*(){return yield this.messageBus.sendAsync("OBR_SCENE_GRID_GET_SCALE",{})})}setScale(t){return v(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_SCENE_GRID_SET_SCALE",{scale:t})})}getColor(){return v(this,void 0,void 0,function*(){let{color:t}=yield this.messageBus.sendAsync("OBR_SCENE_GRID_GET_COLOR",{});return t})}setColor(t){return v(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_SCENE_GRID_SET_COLOR",{color:t})})}getOpacity(){return v(this,void 0,void 0,function*(){let{opacity:t}=yield this.messageBus.sendAsync("OBR_SCENE_GRID_GET_OPACITY",{});return t})}setOpacity(t){return v(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_SCENE_GRID_SET_OPACITY",{opacity:t})})}getType(){return v(this,void 0,void 0,function*(){let{type:t}=yield this.messageBus.sendAsync("OBR_SCENE_GRID_GET_TYPE",{});return t})}setType(t){return v(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_SCENE_GRID_SET_TYPE",{type:t})})}getLineType(){return v(this,void 0,void 0,function*(){let{lineType:t}=yield this.messageBus.sendAsync("OBR_SCENE_GRID_GET_LINE_TYPE",{});return t})}setLineType(t){return v(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_SCENE_GRID_SET_LINE_TYPE",{lineType:t})})}getMeasurement(){return v(this,void 0,void 0,function*(){let{measurement:t}=yield this.messageBus.sendAsync("OBR_SCENE_GRID_GET_MEASUREMENT",{});return t})}setMeasurement(t){return v(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_SCENE_GRID_SET_MEASUREMENT",{measurement:t})})}getLineWidth(){return v(this,void 0,void 0,function*(){let{lineWidth:t}=yield this.messageBus.sendAsync("OBR_SCENE_GRID_GET_LINE_WIDTH",{});return t})}setLineWidth(t){return v(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_SCENE_GRID_SET_LINE_WIDTH",{lineWidth:t})})}snapPosition(t,e,s,i){return v(this,void 0,void 0,function*(){let{position:r}=yield this.messageBus.sendAsync("OBR_SCENE_GRID_SNAP_POSITION",{position:t,snappingSensitivity:e,useCorners:s,useCenter:i});return r})}getDistance(t,e){return v(this,void 0,void 0,function*(){let{distance:s}=yield this.messageBus.sendAsync("OBR_SCENE_GRID_GET_DISTANCE",{from:t,to:e});return s})}onChange(t){let e=s=>{t(s.grid)};return this.messageBus.send("OBR_SCENE_GRID_SUBSCRIBE",{}),this.messageBus.on("OBR_SCENE_GRID_EVENT_CHANGE",e),()=>{this.messageBus.send("OBR_SCENE_GRID_UNSUBSCRIBE",{}),this.messageBus.off("OBR_SCENE_GRID_EVENT_CHANGE",e)}}},vs=Ts,dt=function(t,e,s,i){function r(n){return n instanceof s?n:new s(function(o){o(n)})}return new(s||(s=Promise))(function(n,o){function h(l){try{a(i.next(l))}catch(u){o(u)}}function c(l){try{a(i.throw(l))}catch(u){o(u)}}function a(l){l.done?n(l.value):r(l.value).then(h,c)}a((i=i.apply(t,e||[])).next())})},As=class{constructor(t){this.messageBus=t}undo(){return dt(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_SCENE_HISTORY_UNDO",{})})}redo(){return dt(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_SCENE_HISTORY_REDO",{})})}canUndo(){return dt(this,void 0,void 0,function*(){let{canUndo:t}=yield this.messageBus.sendAsync("OBR_SCENE_HISTORY_CAN_UNDO",{});return t})}canRedo(){return dt(this,void 0,void 0,function*(){let{canRedo:t}=yield this.messageBus.sendAsync("OBR_SCENE_HISTORY_CAN_REDO",{});return t})}},Rs=As,Yt=Symbol.for("immer-nothing"),st=Symbol.for("immer-draftable"),N=Symbol.for("immer-state");function B(t,...e){throw new Error(`[Immer] minified error nr: ${t}. Full error at: https://bit.ly/3cXEKWf`)}var Z=Object.getPrototypeOf;function W(t){return!!t&&!!t[N]}function D(t){return t?Ae(t)||Array.isArray(t)||!!t[st]||!!t.constructor?.[st]||q(t)||at(t):!1}var Bs=Object.prototype.constructor.toString(),he=new WeakMap;function Ae(t){if(!t||typeof t!="object")return!1;let e=Object.getPrototypeOf(t);if(e===null||e===Object.prototype)return!0;let s=Object.hasOwnProperty.call(e,"constructor")&&e.constructor;if(s===Object)return!0;if(typeof s!="function")return!1;let i=he.get(s);return i===void 0&&(i=Function.toString.call(s),he.set(s,i)),i===Bs}function nt(t,e,s=!0){V(t)===0?(s?Reflect.ownKeys(t):Object.keys(t)).forEach(i=>{e(i,t[i],t)}):t.forEach((i,r)=>e(r,i,t))}function V(t){let e=t[N];return e?e.type_:Array.isArray(t)?1:q(t)?2:at(t)?3:0}function rt(t,e){return V(t)===2?t.has(e):Object.prototype.hasOwnProperty.call(t,e)}function bt(t,e){return V(t)===2?t.get(e):t[e]}function Re(t,e,s){let i=V(t);i===2?t.set(e,s):i===3?t.add(s):t[e]=s}function Ss(t,e){return t===e?t!==0||1/t===1/e:t!==t&&e!==e}function q(t){return t instanceof Map}function at(t){return t instanceof Set}function U(t){return t.copy_||t.base_}function Dt(t,e){if(q(t))return new Map(t);if(at(t))return new Set(t);if(Array.isArray(t))return Array.prototype.slice.call(t);let s=Ae(t);if(e===!0||e==="class_only"&&!s){let i=Object.getOwnPropertyDescriptors(t);delete i[N];let r=Reflect.ownKeys(i);for(let n=0;n<r.length;n++){let o=r[n],h=i[o];h.writable===!1&&(h.writable=!0,h.configurable=!0),(h.get||h.set)&&(i[o]={configurable:!0,writable:!0,enumerable:h.enumerable,value:t[o]})}return Object.create(Z(t),i)}else{let i=Z(t);if(i!==null&&s)return{...t};let r=Object.create(i);return Object.assign(r,t)}}function zt(t,e=!1){return pt(t)||W(t)||!D(t)||(V(t)>1&&Object.defineProperties(t,{set:_t,add:_t,clear:_t,delete:_t}),Object.freeze(t),e&&Object.values(t).forEach(s=>zt(s,!0))),t}function Cs(){B(2)}var _t={value:Cs};function pt(t){return t===null||typeof t!="object"?!0:Object.isFrozen(t)}var kt={};function H(t){let e=kt[t];return e||B(0,t),e}function xs(t,e){kt[t]||(kt[t]=e)}var ot;function Be(){return ot}function Is(t,e){return{drafts_:[],parent_:t,immer_:e,canAutoFreeze_:!0,unfinalizedDrafts_:0}}function ce(t,e){e&&(H("Patches"),t.patches_=[],t.inversePatches_=[],t.patchListener_=e)}function Gt(t){Ut(t),t.drafts_.forEach(Ns),t.drafts_=null}function Ut(t){t===ot&&(ot=t.parent_)}function de(t){return ot=Is(ot,t)}function Ns(t){let e=t[N];e.type_===0||e.type_===1?e.revoke_():e.revoked_=!0}function _e(t,e){e.unfinalizedDrafts_=e.drafts_.length;let s=e.drafts_[0];return t!==void 0&&t!==s?(s[N].modified_&&(Gt(e),B(4)),D(t)&&(t=Et(e,t),e.parent_||mt(e,t)),e.patches_&&H("Patches").generateReplacementPatches_(s[N].base_,t,e.patches_,e.inversePatches_)):t=Et(e,s,[]),Gt(e),e.patches_&&e.patchListener_(e.patches_,e.inversePatches_),t!==Yt?t:void 0}function Et(t,e,s){if(pt(e))return e;let i=t.immer_.shouldUseStrictIteration(),r=e[N];if(!r)return nt(e,(n,o)=>fe(t,r,e,n,o,s),i),e;if(r.scope_!==t)return e;if(!r.modified_)return mt(t,r.base_,!0),r.base_;if(!r.finalized_){r.finalized_=!0,r.scope_.unfinalizedDrafts_--;let n=r.copy_,o=n,h=!1;r.type_===3&&(o=new Set(n),n.clear(),h=!0),nt(o,(c,a)=>fe(t,r,n,c,a,s,h),i),mt(t,n,!1),s&&t.patches_&&H("Patches").generatePatches_(r,s,t.patches_,t.inversePatches_)}return r.copy_}function fe(t,e,s,i,r,n,o){if(r==null||typeof r!="object"&&!o)return;let h=pt(r);if(!(h&&!o)){if(W(r)){let c=n&&e&&e.type_!==3&&!rt(e.assigned_,i)?n.concat(i):void 0,a=Et(t,r,c);if(Re(s,i,a),W(a))t.canAutoFreeze_=!1;else return}else o&&s.add(r);if(D(r)&&!h){if(!t.immer_.autoFreeze_&&t.unfinalizedDrafts_<1||e&&e.base_&&e.base_[i]===r&&h)return;Et(t,r),(!e||!e.scope_.parent_)&&typeof i!="symbol"&&(q(s)?s.has(i):Object.prototype.propertyIsEnumerable.call(s,i))&&mt(t,r)}}}function mt(t,e,s=!1){!t.parent_&&t.immer_.autoFreeze_&&t.canAutoFreeze_&&zt(e,s)}function bs(t,e){let s=Array.isArray(t),i={type_:s?1:0,scope_:e?e.scope_:Be(),modified_:!1,finalized_:!1,assigned_:{},parent_:e,base_:t,draft_:null,copy_:null,revoke_:null,isManual_:!1},r=i,n=Kt;s&&(r=[i],n=lt);let{revoke:o,proxy:h}=Proxy.revocable(r,n);return i.draft_=h,i.revoke_=o,h}var Kt={get(t,e){if(e===N)return t;let s=U(t);if(!rt(s,e))return Ms(t,s,e);let i=s[e];return t.finalized_||!D(i)?i:i===Mt(t.base_,e)?(Lt(t),t.copy_[e]=Vt(i,t)):i},has(t,e){return e in U(t)},ownKeys(t){return Reflect.ownKeys(U(t))},set(t,e,s){let i=Se(U(t),e);if(i?.set)return i.set.call(t.draft_,s),!0;if(!t.modified_){let r=Mt(U(t),e),n=r?.[N];if(n&&n.base_===s)return t.copy_[e]=s,t.assigned_[e]=!1,!0;if(Ss(s,r)&&(s!==void 0||rt(t.base_,e)))return!0;Lt(t),Wt(t)}return t.copy_[e]===s&&(s!==void 0||e in t.copy_)||Number.isNaN(s)&&Number.isNaN(t.copy_[e])||(t.copy_[e]=s,t.assigned_[e]=!0),!0},deleteProperty(t,e){return Mt(t.base_,e)!==void 0||e in t.base_?(t.assigned_[e]=!1,Lt(t),Wt(t)):delete t.assigned_[e],t.copy_&&delete t.copy_[e],!0},getOwnPropertyDescriptor(t,e){let s=U(t),i=Reflect.getOwnPropertyDescriptor(s,e);return i&&{writable:!0,configurable:t.type_!==1||e!=="length",enumerable:i.enumerable,value:s[e]}},defineProperty(){B(11)},getPrototypeOf(t){return Z(t.base_)},setPrototypeOf(){B(12)}},lt={};nt(Kt,(t,e)=>{lt[t]=function(){return arguments[0]=arguments[0][0],e.apply(this,arguments)}});lt.deleteProperty=function(t,e){return lt.set.call(this,t,e,void 0)};lt.set=function(t,e,s){return Kt.set.call(this,t[0],e,s,t[0])};function Mt(t,e){let s=t[N];return(s?U(s):t)[e]}function Ms(t,e,s){let i=Se(e,s);return i?"value"in i?i.value:i.get?.call(t.draft_):void 0}function Se(t,e){if(!(e in t))return;let s=Z(t);for(;s;){let i=Object.getOwnPropertyDescriptor(s,e);if(i)return i;s=Z(s)}}function Wt(t){t.modified_||(t.modified_=!0,t.parent_&&Wt(t.parent_))}function Lt(t){t.copy_||(t.copy_=Dt(t.base_,t.scope_.immer_.useStrictShallowCopy_))}var Ls=class{constructor(t){this.autoFreeze_=!0,this.useStrictShallowCopy_=!1,this.useStrictIteration_=!0,this.produce=(e,s,i)=>{if(typeof e=="function"&&typeof s!="function"){let n=s;s=e;let o=this;return function(h=n,...c){return o.produce(h,a=>s.call(this,a,...c))}}typeof s!="function"&&B(6),i!==void 0&&typeof i!="function"&&B(7);let r;if(D(e)){let n=de(this),o=Vt(e,void 0),h=!0;try{r=s(o),h=!1}finally{h?Gt(n):Ut(n)}return ce(n,i),_e(r,n)}else if(!e||typeof e!="object"){if(r=s(e),r===void 0&&(r=e),r===Yt&&(r=void 0),this.autoFreeze_&&zt(r,!0),i){let n=[],o=[];H("Patches").generateReplacementPatches_(e,r,n,o),i(n,o)}return r}else B(1,e)},this.produceWithPatches=(e,s)=>{if(typeof e=="function")return(n,...o)=>this.produceWithPatches(n,h=>e(h,...o));let i,r;return[this.produce(e,s,(n,o)=>{i=n,r=o}),i,r]},typeof t?.autoFreeze=="boolean"&&this.setAutoFreeze(t.autoFreeze),typeof t?.useStrictShallowCopy=="boolean"&&this.setUseStrictShallowCopy(t.useStrictShallowCopy),typeof t?.useStrictIteration=="boolean"&&this.setUseStrictIteration(t.useStrictIteration)}createDraft(t){D(t)||B(8),W(t)&&(t=ws(t));let e=de(this),s=Vt(t,void 0);return s[N].isManual_=!0,Ut(e),s}finishDraft(t,e){let s=t&&t[N];(!s||!s.isManual_)&&B(9);let{scope_:i}=s;return ce(i,e),_e(void 0,i)}setAutoFreeze(t){this.autoFreeze_=t}setUseStrictShallowCopy(t){this.useStrictShallowCopy_=t}setUseStrictIteration(t){this.useStrictIteration_=t}shouldUseStrictIteration(){return this.useStrictIteration_}applyPatches(t,e){let s;for(s=e.length-1;s>=0;s--){let r=e[s];if(r.path.length===0&&r.op==="replace"){t=r.value;break}}s>-1&&(e=e.slice(s+1));let i=H("Patches").applyPatches_;return W(t)?i(t,e):this.produce(t,r=>i(r,e))}};function Vt(t,e){let s=q(t)?H("MapSet").proxyMap_(t,e):at(t)?H("MapSet").proxySet_(t,e):bs(t,e);return(e?e.scope_:Be()).drafts_.push(s),s}function ws(t){return W(t)||B(10,t),Ce(t)}function Ce(t){if(!D(t)||pt(t))return t;let e=t[N],s,i=!0;if(e){if(!e.modified_)return e.base_;e.finalized_=!0,s=Dt(t,e.scope_.immer_.useStrictShallowCopy_),i=e.scope_.immer_.shouldUseStrictIteration()}else s=Dt(t,!0);return nt(s,(r,n)=>{Re(s,r,Ce(n))},i),e&&(e.finalized_=!1),s}function Qt(){let t="replace",e="add",s="remove";function i(u,f,E,p){switch(u.type_){case 0:case 2:return n(u,f,E,p);case 1:return r(u,f,E,p);case 3:return o(u,f,E,p)}}function r(u,f,E,p){let{base_:O,assigned_:m}=u,g=u.copy_;g.length<O.length&&([O,g]=[g,O],[E,p]=[p,E]);for(let d=0;d<O.length;d++)if(m[d]&&g[d]!==O[d]){let y=f.concat([d]);E.push({op:t,path:y,value:l(g[d])}),p.push({op:t,path:y,value:l(O[d])})}for(let d=O.length;d<g.length;d++){let y=f.concat([d]);E.push({op:e,path:y,value:l(g[d])})}for(let d=g.length-1;O.length<=d;--d){let y=f.concat([d]);p.push({op:s,path:y})}}function n(u,f,E,p){let{base_:O,copy_:m}=u;nt(u.assigned_,(g,d)=>{let y=bt(O,g),I=bt(m,g),_=d?rt(O,g)?t:e:s;if(y===I&&_===t)return;let R=f.concat(g);E.push(_===s?{op:_,path:R}:{op:_,path:R,value:I}),p.push(_===e?{op:s,path:R}:_===s?{op:e,path:R,value:l(y)}:{op:t,path:R,value:l(y)})})}function o(u,f,E,p){let{base_:O,copy_:m}=u,g=0;O.forEach(d=>{if(!m.has(d)){let y=f.concat([g]);E.push({op:s,path:y,value:d}),p.unshift({op:e,path:y,value:d})}g++}),g=0,m.forEach(d=>{if(!O.has(d)){let y=f.concat([g]);E.push({op:e,path:y,value:d}),p.unshift({op:s,path:y,value:d})}g++})}function h(u,f,E,p){E.push({op:t,path:[],value:f===Yt?void 0:f}),p.push({op:t,path:[],value:u})}function c(u,f){return f.forEach(E=>{let{path:p,op:O}=E,m=u;for(let I=0;I<p.length-1;I++){let _=V(m),R=p[I];typeof R!="string"&&typeof R!="number"&&(R=""+R),(_===0||_===1)&&(R==="__proto__"||R==="constructor")&&B(19),typeof m=="function"&&R==="prototype"&&B(19),m=bt(m,R),typeof m!="object"&&B(18,p.join("/"))}let g=V(m),d=a(E.value),y=p[p.length-1];switch(O){case t:switch(g){case 2:return m.set(y,d);case 3:B(16);default:return m[y]=d}case e:switch(g){case 1:return y==="-"?m.push(d):m.splice(y,0,d);case 2:return m.set(y,d);case 3:return m.add(d);default:return m[y]=d}case s:switch(g){case 1:return m.splice(y,1);case 2:return m.delete(y);case 3:return m.delete(E.value);default:return delete m[y]}default:B(17,O)}}),u}function a(u){if(!D(u))return u;if(Array.isArray(u))return u.map(a);if(q(u))return new Map(Array.from(u.entries()).map(([E,p])=>[E,a(p)]));if(at(u))return new Set(Array.from(u).map(a));let f=Object.create(Z(u));for(let E in u)f[E]=a(u[E]);return rt(u,st)&&(f[st]=u[st]),f}function l(u){return W(u)?a(u):u}xs("Patches",{applyPatches_:c,generatePatches_:i,generateReplacementPatches_:h})}var Ht=new Ls,vn=Ht.produce,$t=Ht.produceWithPatches.bind(Ht),K=function(t,e,s,i){function r(n){return n instanceof s?n:new s(function(o){o(n)})}return new(s||(s=Promise))(function(n,o){function h(l){try{a(i.next(l))}catch(u){o(u)}}function c(l){try{a(i.throw(l))}catch(u){o(u)}}function a(l){l.done?n(l.value):r(l.value).then(h,c)}a((i=i.apply(t,e||[])).next())})};Qt();var Ps=class{constructor(t){this.messageBus=t}getItems(t){return K(this,void 0,void 0,function*(){if(Array.isArray(t)){let{items:e}=yield this.messageBus.sendAsync("OBR_SCENE_ITEMS_GET_ITEMS",{ids:t});return e}else if(t){let{items:e}=yield this.messageBus.sendAsync("OBR_SCENE_ITEMS_GET_ALL_ITEMS",{});return e.filter(t)}else{let{items:e}=yield this.messageBus.sendAsync("OBR_SCENE_ITEMS_GET_ALL_ITEMS",{});return e}})}isItemArray(t){return Array.isArray(t)&&t.every(e=>typeof e!="string")}updateItems(t,e){return K(this,void 0,void 0,function*(){let s;this.isItemArray(t)?s=t:s=yield this.getItems(t);let[i,r]=$t(s,e),n=i.map(h=>({id:h.id,type:h.type}));for(let h of r){let[c,a]=h.path;typeof c=="number"&&typeof a=="string"&&(n[c][a]=i[c][a])}let o=n.filter(h=>Object.keys(h).length>2);o.length!==0&&(yield this.messageBus.sendAsync("OBR_SCENE_ITEMS_UPDATE_ITEMS",{updates:o}))})}addItems(t){return K(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_SCENE_ITEMS_ADD_ITEMS",{items:t})})}deleteItems(t){return K(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_SCENE_ITEMS_DELETE_ITEMS",{ids:t})})}getItemAttachments(t){return K(this,void 0,void 0,function*(){let{items:e}=yield this.messageBus.sendAsync("OBR_SCENE_ITEMS_GET_ITEM_ATTACHMENTS",{ids:t});return e})}getItemBounds(t){return K(this,void 0,void 0,function*(){let{bounds:e}=yield this.messageBus.sendAsync("OBR_SCENE_ITEMS_GET_ITEM_BOUNDS",{ids:t});return e})}onChange(t){let e=s=>{t(s.items)};return this.messageBus.send("OBR_SCENE_ITEMS_SUBSCRIBE",{}),this.messageBus.on("OBR_SCENE_ITEMS_EVENT_CHANGE",e),()=>{this.messageBus.send("OBR_SCENE_ITEMS_UNSUBSCRIBE",{}),this.messageBus.off("OBR_SCENE_ITEMS_EVENT_CHANGE",e)}}},Ds=Ps,Q=function(t,e,s,i){function r(n){return n instanceof s?n:new s(function(o){o(n)})}return new(s||(s=Promise))(function(n,o){function h(l){try{a(i.next(l))}catch(u){o(u)}}function c(l){try{a(i.throw(l))}catch(u){o(u)}}function a(l){l.done?n(l.value):r(l.value).then(h,c)}a((i=i.apply(t,e||[])).next())})};Qt();var ks=class{constructor(t){this.messageBus=t}getItems(t){return Q(this,void 0,void 0,function*(){if(Array.isArray(t)){let{items:e}=yield this.messageBus.sendAsync("OBR_SCENE_LOCAL_GET_ITEMS",{ids:t});return e}else if(t){let{items:e}=yield this.messageBus.sendAsync("OBR_SCENE_LOCAL_GET_ALL_ITEMS",{});return e.filter(t)}else{let{items:e}=yield this.messageBus.sendAsync("OBR_SCENE_LOCAL_GET_ALL_ITEMS",{});return e}})}isItemArray(t){return Array.isArray(t)&&t.every(e=>typeof e!="string")}updateItems(t,e,s){return Q(this,void 0,void 0,function*(){let i;this.isItemArray(t)?i=t:i=yield this.getItems(t);let[r,n]=$t(i,e),o=r.map(c=>({id:c.id,type:c.type}));for(let c of n){let[a,l]=c.path;typeof a=="number"&&typeof l=="string"&&(o[a][l]=r[a][l])}let h=o.filter(c=>Object.keys(c).length>2);h.length!==0&&(yield this.messageBus.sendAsync("OBR_SCENE_LOCAL_UPDATE_ITEMS",{updates:h,fastUpdate:s}))})}addItems(t){return Q(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_SCENE_LOCAL_ADD_ITEMS",{items:t})})}deleteItems(t){return Q(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_SCENE_LOCAL_DELETE_ITEMS",{ids:t})})}getItemAttachments(t){return Q(this,void 0,void 0,function*(){let{items:e}=yield this.messageBus.sendAsync("OBR_SCENE_LOCAL_GET_ITEM_ATTACHMENTS",{ids:t});return e})}getItemBounds(t){return Q(this,void 0,void 0,function*(){let{bounds:e}=yield this.messageBus.sendAsync("OBR_SCENE_LOCAL_GET_ITEM_BOUNDS",{ids:t});return e})}onChange(t){let e=s=>{t(s.items)};return this.messageBus.send("OBR_SCENE_LOCAL_SUBSCRIBE",{}),this.messageBus.on("OBR_SCENE_LOCAL_EVENT_CHANGE",e),()=>{this.messageBus.send("OBR_SCENE_LOCAL_UNSUBSCRIBE",{}),this.messageBus.off("OBR_SCENE_LOCAL_EVENT_CHANGE",e)}}},Gs=ks,wt=function(t,e,s,i){function r(n){return n instanceof s?n:new s(function(o){o(n)})}return new(s||(s=Promise))(function(n,o){function h(l){try{a(i.next(l))}catch(u){o(u)}}function c(l){try{a(i.throw(l))}catch(u){o(u)}}function a(l){l.done?n(l.value):r(l.value).then(h,c)}a((i=i.apply(t,e||[])).next())})},Us=class{constructor(t){this.messageBus=t,this.grid=new vs(t),this.fog=new Os(t),this.history=new Rs(t),this.items=new Ds(t),this.local=new Gs(t)}isReady(){return wt(this,void 0,void 0,function*(){let{ready:t}=yield this.messageBus.sendAsync("OBR_SCENE_IS_READY",{});return t})}onReadyChange(t){let e=s=>{t(s.ready)};return this.messageBus.send("OBR_SCENE_READY_SUBSCRIBE",{}),this.messageBus.on("OBR_SCENE_EVENT_READY_CHANGE",e),()=>{this.messageBus.send("OBR_SCENE_READY_UNSUBSCRIBE",{}),this.messageBus.off("OBR_SCENE_EVENT_READY_CHANGE",e)}}getMetadata(){return wt(this,void 0,void 0,function*(){let{metadata:t}=yield this.messageBus.sendAsync("OBR_SCENE_GET_METADATA",{});return t})}setMetadata(t){return wt(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_SCENE_SET_METADATA",{update:t})})}onMetadataChange(t){let e=s=>{t(s.metadata)};return this.messageBus.send("OBR_SCENE_METADATA_SUBSCRIBE",{}),this.messageBus.on("OBR_SCENE_METADATA_EVENT_CHANGE",e),()=>{this.messageBus.send("OBR_SCENE_METADATA_UNSUBSCRIBE",{}),this.messageBus.off("OBR_SCENE_METADATA_EVENT_CHANGE",e)}}},Ws=Us;function xe(t){return t.startsWith("http")?t:`${window.location.origin}${t}`}function it(t){return t.map(e=>Object.assign(Object.assign({},e),{icon:xe(e.icon)}))}function Xt(t){return Object.assign(Object.assign({},t),{url:xe(t.url)})}var ye=function(t,e,s,i){function r(n){return n instanceof s?n:new s(function(o){o(n)})}return new(s||(s=Promise))(function(n,o){function h(l){try{a(i.next(l))}catch(u){o(u)}}function c(l){try{a(i.throw(l))}catch(u){o(u)}}function a(l){l.done?n(l.value):r(l.value).then(h,c)}a((i=i.apply(t,e||[])).next())})},Vs=class{constructor(t){this.contextMenus={},this.handleClick=e=>{var s;let i=this.contextMenus[e.id];i&&((s=i.onClick)===null||s===void 0||s.call(i,e.context,e.elementId))},this.messageBus=t,t.on("OBR_CONTEXT_MENU_EVENT_CLICK",this.handleClick)}create(t){return ye(this,void 0,void 0,function*(){this.messageBus.sendAsync("OBR_CONTEXT_MENU_CREATE",{id:t.id,shortcut:t.shortcut,icons:it(t.icons),embed:t.embed&&Xt(t.embed)}),this.contextMenus[t.id]=t})}remove(t){return ye(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_CONTEXT_MENU_REMOVE",{id:t}),delete this.contextMenus[t]})}},Hs=Vs,M=function(t,e,s,i){function r(n){return n instanceof s?n:new s(function(o){o(n)})}return new(s||(s=Promise))(function(n,o){function h(l){try{a(i.next(l))}catch(u){o(u)}}function c(l){try{a(i.throw(l))}catch(u){o(u)}}function a(l){l.done?n(l.value):r(l.value).then(h,c)}a((i=i.apply(t,e||[])).next())})},js=class{constructor(t){this.tools={},this.toolActions={},this.toolModes={},this.handleToolClick=e=>{let s=this.tools[e.id];if(s)if(s.onClick){let i=s.onClick(e.context,e.elementId);Promise.resolve(i).then(r=>{r&&this.messageBus.send("OBR_TOOL_ACTIVATE",{id:e.id})})}else this.messageBus.send("OBR_TOOL_ACTIVATE",{id:e.id})},this.handleToolActionClick=e=>{var s;let i=this.toolActions[e.id];i&&((s=i.onClick)===null||s===void 0||s.call(i,e.context,e.elementId))},this.handleToolModeClick=e=>{let s=this.toolModes[e.id];if(s)if(s.onClick){let i=s.onClick(e.context,e.elementId);Promise.resolve(i).then(r=>{r&&this.messageBus.send("OBR_TOOL_MODE_ACTIVATE",{toolId:e.context.activeTool,modeId:e.id})})}else this.messageBus.send("OBR_TOOL_MODE_ACTIVATE",{toolId:e.context.activeTool,modeId:e.id})},this.handleToolModeToolClick=e=>{let s=this.toolModes[e.id];if(s)if(s.onToolClick){let i=s.onToolClick(e.context,e.event);Promise.resolve(i).then(r=>{r&&e.event.target&&!e.event.target.locked&&this.messageBus.sendAsync("OBR_PLAYER_SELECT",{items:[e.event.target.id]})})}else e.event.target&&!e.event.target.locked&&this.messageBus.sendAsync("OBR_PLAYER_SELECT",{items:[e.event.target.id]})},this.handleToolModeToolDoubleClick=e=>{let s=this.toolModes[e.id];if(s)if(s.onToolDoubleClick){let i=s.onToolDoubleClick(e.context,e.event);Promise.resolve(i).then(r=>{r&&e.event.target&&this.messageBus.sendAsync("OBR_PLAYER_SELECT",{items:[e.event.target.id]})})}else e.event.target&&this.messageBus.sendAsync("OBR_PLAYER_SELECT",{items:[e.event.target.id]})},this.handleToolModeToolDown=e=>{var s;let i=this.toolModes[e.id];i&&((s=i.onToolDown)===null||s===void 0||s.call(i,e.context,e.event))},this.handleToolModeToolMove=e=>{var s;let i=this.toolModes[e.id];i&&((s=i.onToolMove)===null||s===void 0||s.call(i,e.context,e.event))},this.handleToolModeToolUp=e=>{var s;let i=this.toolModes[e.id];i&&((s=i.onToolUp)===null||s===void 0||s.call(i,e.context,e.event))},this.handleToolModeToolDragStart=e=>{var s;let i=this.toolModes[e.id];i&&((s=i.onToolDragStart)===null||s===void 0||s.call(i,e.context,e.event))},this.handleToolModeToolDragMove=e=>{var s;let i=this.toolModes[e.id];i&&((s=i.onToolDragMove)===null||s===void 0||s.call(i,e.context,e.event))},this.handleToolModeToolDragEnd=e=>{var s;let i=this.toolModes[e.id];i&&((s=i.onToolDragEnd)===null||s===void 0||s.call(i,e.context,e.event))},this.handleToolModeToolDragCancel=e=>{var s;let i=this.toolModes[e.id];i&&((s=i.onToolDragCancel)===null||s===void 0||s.call(i,e.context,e.event))},this.handleToolModeKeyDown=e=>{var s;let i=this.toolModes[e.id];i&&((s=i.onKeyDown)===null||s===void 0||s.call(i,e.context,e.event))},this.handleToolModeKeyUp=e=>{var s;let i=this.toolModes[e.id];i&&((s=i.onKeyUp)===null||s===void 0||s.call(i,e.context,e.event))},this.handleToolModeActivate=e=>{var s;let i=this.toolModes[e.id];i&&((s=i.onActivate)===null||s===void 0||s.call(i,e.context))},this.handleToolModeDeactivate=e=>{var s;let i=this.toolModes[e.id];i&&((s=i.onDeactivate)===null||s===void 0||s.call(i,e.context))},this.messageBus=t,t.on("OBR_TOOL_EVENT_CLICK",this.handleToolClick),t.on("OBR_TOOL_ACTION_EVENT_CLICK",this.handleToolActionClick),t.on("OBR_TOOL_MODE_EVENT_CLICK",this.handleToolModeClick),t.on("OBR_TOOL_MODE_EVENT_TOOL_CLICK",this.handleToolModeToolClick),t.on("OBR_TOOL_MODE_EVENT_TOOL_DOUBLE_CLICK",this.handleToolModeToolDoubleClick),t.on("OBR_TOOL_MODE_EVENT_TOOL_DOWN",this.handleToolModeToolDown),t.on("OBR_TOOL_MODE_EVENT_TOOL_MOVE",this.handleToolModeToolMove),t.on("OBR_TOOL_MODE_EVENT_TOOL_UP",this.handleToolModeToolUp),t.on("OBR_TOOL_MODE_EVENT_TOOL_DRAG_START",this.handleToolModeToolDragStart),t.on("OBR_TOOL_MODE_EVENT_TOOL_DRAG_MOVE",this.handleToolModeToolDragMove),t.on("OBR_TOOL_MODE_EVENT_TOOL_DRAG_END",this.handleToolModeToolDragEnd),t.on("OBR_TOOL_MODE_EVENT_TOOL_DRAG_CANCEL",this.handleToolModeToolDragCancel),t.on("OBR_TOOL_MODE_EVENT_KEY_DOWN",this.handleToolModeKeyDown),t.on("OBR_TOOL_MODE_EVENT_KEY_UP",this.handleToolModeKeyUp),t.on("OBR_TOOL_MODE_EVENT_ACTIVATE",this.handleToolModeActivate),t.on("OBR_TOOL_MODE_EVENT_DEACTIVATE",this.handleToolModeDeactivate)}create(t){return M(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_TOOL_CREATE",{id:t.id,shortcut:t.shortcut,defaultMode:t.defaultMode,defaultMetadata:t.defaultMetadata,icons:it(t.icons),disabled:t.disabled}),this.tools[t.id]=t})}remove(t){return M(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_TOOL_REMOVE",{id:t}),delete this.tools[t]})}activateTool(t){return M(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_TOOL_ACTIVATE",{id:t})})}getActiveTool(){return M(this,void 0,void 0,function*(){let{id:t}=yield this.messageBus.sendAsync("OBR_TOOL_GET_ACTIVE",{});return t})}onToolChange(t){let e=s=>{t(s.id)};return this.messageBus.send("OBR_TOOL_ACTIVE_SUBSCRIBE",{}),this.messageBus.on("OBR_TOOL_ACTIVE_EVENT_CHANGE",e),()=>{this.messageBus.send("OBR_TOOL_ACTIVE_UNSUBSCRIBE",{}),this.messageBus.off("OBR_TOOL_ACTIVE_EVENT_CHANGE",e)}}getMetadata(t){return M(this,void 0,void 0,function*(){let{metadata:e}=yield this.messageBus.sendAsync("OBR_TOOL_GET_METADATA",{id:t});return e})}setMetadata(t,e){return M(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_TOOL_SET_METADATA",{toolId:t,update:e})})}createAction(t){return M(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_TOOL_ACTION_CREATE",{id:t.id,shortcut:t.shortcut,icons:it(t.icons),disabled:t.disabled}),this.toolActions[t.id]=t})}removeAction(t){return M(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_TOOL_ACTION_REMOVE",{id:t}),delete this.tools[t]})}createMode(t){return M(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_TOOL_MODE_CREATE",{id:t.id,shortcut:t.shortcut,icons:it(t.icons),preventDrag:t.preventDrag,disabled:t.disabled,cursors:t.cursors}),this.toolModes[t.id]=t})}removeMode(t){return M(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_TOOL_MODE_REMOVE",{id:t}),delete this.tools[t]})}activateMode(t,e){return M(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_TOOL_MODE_ACTIVATE",{toolId:t,modeId:e})})}getActiveToolMode(){return M(this,void 0,void 0,function*(){let{id:t}=yield this.messageBus.sendAsync("OBR_TOOL_MODE_GET_ACTIVE",{});return t})}onToolModeChange(t){let e=s=>{t(s.id)};return this.messageBus.send("OBR_TOOL_MODE_ACTIVE_SUBSCRIBE",{}),this.messageBus.on("OBR_TOOL_MODE_ACTIVE_EVENT_CHANGE",e),()=>{this.messageBus.send("OBR_TOOL_MODE_ACTIVE_UNSUBSCRIBE",{}),this.messageBus.off("OBR_TOOL_MODE_ACTIVE_EVENT_CHANGE",e)}}},Fs=js,$=function(t,e,s,i){function r(n){return n instanceof s?n:new s(function(o){o(n)})}return new(s||(s=Promise))(function(n,o){function h(l){try{a(i.next(l))}catch(u){o(u)}}function c(l){try{a(i.throw(l))}catch(u){o(u)}}function a(l){l.done?n(l.value):r(l.value).then(h,c)}a((i=i.apply(t,e||[])).next())})},Ys=class{constructor(t){this.messageBus=t}open(t){return $(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_POPOVER_OPEN",Object.assign({},Xt(t)))})}close(t){return $(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_POPOVER_CLOSE",{id:t})})}getWidth(t){return $(this,void 0,void 0,function*(){let{width:e}=yield this.messageBus.sendAsync("OBR_POPOVER_GET_WIDTH",{id:t});return e})}setWidth(t,e){return $(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_POPOVER_SET_WIDTH",{id:t,width:e})})}getHeight(t){return $(this,void 0,void 0,function*(){let{height:e}=yield this.messageBus.sendAsync("OBR_POPOVER_GET_HEIGHT",{id:t});return e})}setHeight(t,e){return $(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_POPOVER_SET_HEIGHT",{id:t,height:e})})}},zs=Ys,Ee=function(t,e,s,i){function r(n){return n instanceof s?n:new s(function(o){o(n)})}return new(s||(s=Promise))(function(n,o){function h(l){try{a(i.next(l))}catch(u){o(u)}}function c(l){try{a(i.throw(l))}catch(u){o(u)}}function a(l){l.done?n(l.value):r(l.value).then(h,c)}a((i=i.apply(t,e||[])).next())})},Ks=class{constructor(t){this.messageBus=t}open(t){return Ee(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_MODAL_OPEN",Object.assign({},Xt(t)))})}close(t){return Ee(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_MODAL_CLOSE",{id:t})})}},Qs=Ks,C=function(t,e,s,i){function r(n){return n instanceof s?n:new s(function(o){o(n)})}return new(s||(s=Promise))(function(n,o){function h(l){try{a(i.next(l))}catch(u){o(u)}}function c(l){try{a(i.throw(l))}catch(u){o(u)}}function a(l){l.done?n(l.value):r(l.value).then(h,c)}a((i=i.apply(t,e||[])).next())})},$s=class{constructor(t){this.messageBus=t}getWidth(){return C(this,void 0,void 0,function*(){let{width:t}=yield this.messageBus.sendAsync("OBR_ACTION_GET_WIDTH",{});return t})}setWidth(t){return C(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_ACTION_SET_WIDTH",{width:t})})}getHeight(){return C(this,void 0,void 0,function*(){let{height:t}=yield this.messageBus.sendAsync("OBR_ACTION_GET_HEIGHT",{});return t})}setHeight(t){return C(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_ACTION_SET_HEIGHT",{height:t})})}getBadgeText(){return C(this,void 0,void 0,function*(){let{badgeText:t}=yield this.messageBus.sendAsync("OBR_ACTION_GET_BADGE_TEXT",{});return t})}setBadgeText(t){return C(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_ACTION_SET_BADGE_TEXT",{badgeText:t})})}getBadgeBackgroundColor(){return C(this,void 0,void 0,function*(){let{badgeBackgroundColor:t}=yield this.messageBus.sendAsync("OBR_ACTION_GET_BADGE_BACKGROUND_COLOR",{});return t})}setBadgeBackgroundColor(t){return C(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_ACTION_SET_BADGE_BACKGROUND_COLOR",{badgeBackgroundColor:t})})}getIcon(){return C(this,void 0,void 0,function*(){let{icon:t}=yield this.messageBus.sendAsync("OBR_ACTION_GET_ICON",{});return t})}setIcon(t){return C(this,void 0,void 0,function*(){let e=it([{icon:t}]);yield this.messageBus.sendAsync("OBR_ACTION_SET_ICON",{icon:e[0].icon})})}getTitle(){return C(this,void 0,void 0,function*(){let{title:t}=yield this.messageBus.sendAsync("OBR_ACTION_GET_TITLE",{});return t})}setTitle(t){return C(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_ACTION_SET_TITLE",{title:t})})}isOpen(){return C(this,void 0,void 0,function*(){let{isOpen:t}=yield this.messageBus.sendAsync("OBR_ACTION_GET_IS_OPEN",{});return t})}open(){return C(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_ACTION_OPEN",{})})}close(){return C(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_ACTION_CLOSE",{})})}onOpenChange(t){let e=s=>{t(s.isOpen)};return this.messageBus.send("OBR_ACTION_IS_OPEN_SUBSCRIBE",{}),this.messageBus.on("OBR_ACTION_IS_OPEN_EVENT_CHANGE",e),()=>{this.messageBus.send("OBR_IS_OPEN_ACTION_UNSUBSCRIBE",{}),this.messageBus.off("OBR_ACTION_IS_OPEN_EVENT_CHANGE",e)}}},Xs=$s,Zs=function(t,e,s,i){function r(n){return n instanceof s?n:new s(function(o){o(n)})}return new(s||(s=Promise))(function(n,o){function h(l){try{a(i.next(l))}catch(u){o(u)}}function c(l){try{a(i.throw(l))}catch(u){o(u)}}function a(l){l.done?n(l.value):r(l.value).then(h,c)}a((i=i.apply(t,e||[])).next())})};Qt();var qs=class{constructor(t){this.messageBus=t}startItemInteraction(t){return Zs(this,void 0,void 0,function*(){let{id:e}=yield this.messageBus.sendAsync("OBR_INTERACTION_START_ITEM_INTERACTION",{baseState:t}),s=t;return[i=>{let[r,n]=$t(s,i);return s=r,this.messageBus.send("OBR_INTERACTION_UPDATE_ITEM_INTERACTION",{id:e,patches:n}),r},()=>{this.messageBus.send("OBR_INTERACTION_STOP_ITEM_INTERACTION",{id:e})}]})}},Js=qs,ti=function(t,e,s,i){function r(n){return n instanceof s?n:new s(function(o){o(n)})}return new(s||(s=Promise))(function(n,o){function h(l){try{a(i.next(l))}catch(u){o(u)}}function c(l){try{a(i.throw(l))}catch(u){o(u)}}function a(l){l.done?n(l.value):r(l.value).then(h,c)}a((i=i.apply(t,e||[])).next())})},ei=class{constructor(t){this.messageBus=t}getPlayers(){return ti(this,void 0,void 0,function*(){let{players:t}=yield this.messageBus.sendAsync("OBR_PARTY_GET_PLAYERS",{});return t})}onChange(t){let e=s=>{t(s.players)};return this.messageBus.send("OBR_PARTY_SUBSCRIBE",{}),this.messageBus.on("OBR_PARTY_EVENT_CHANGE",e),()=>{this.messageBus.send("OBR_PARTY_UNSUBSCRIBE",{}),this.messageBus.off("OBR_PARTY_EVENT_CHANGE",e)}}},si=ei,Pt=function(t,e,s,i){function r(n){return n instanceof s?n:new s(function(o){o(n)})}return new(s||(s=Promise))(function(n,o){function h(l){try{a(i.next(l))}catch(u){o(u)}}function c(l){try{a(i.throw(l))}catch(u){o(u)}}function a(l){l.done?n(l.value):r(l.value).then(h,c)}a((i=i.apply(t,e||[])).next())})},ii=class{constructor(t){this.messageBus=t}get id(){return this.messageBus.roomId}getPermissions(){return Pt(this,void 0,void 0,function*(){let{permissions:t}=yield this.messageBus.sendAsync("OBR_ROOM_GET_PERMISSIONS",{});return t})}getMetadata(){return Pt(this,void 0,void 0,function*(){let{metadata:t}=yield this.messageBus.sendAsync("OBR_ROOM_GET_METADATA",{});return t})}setMetadata(t){return Pt(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_ROOM_SET_METADATA",{update:t})})}onMetadataChange(t){let e=s=>{t(s.metadata)};return this.messageBus.send("OBR_ROOM_METADATA_SUBSCRIBE",{}),this.messageBus.on("OBR_ROOM_METADATA_EVENT_CHANGE",e),()=>{this.messageBus.send("OBR_METADATA_ROOM_UNSUBSCRIBE",{}),this.messageBus.off("OBR_ROOM_METADATA_EVENT_CHANGE",e)}}onPermissionsChange(t){let e=s=>{t(s.permissions)};return this.messageBus.send("OBR_ROOM_PERMISSIONS_SUBSCRIBE",{}),this.messageBus.on("OBR_ROOM_PERMISSIONS_EVENT_CHANGE",e),()=>{this.messageBus.send("OBR_PERMISSIONS_ROOM_UNSUBSCRIBE",{}),this.messageBus.off("OBR_ROOM_PERMISSIONS_EVENT_CHANGE",e)}}},ni=ii,ri=function(t,e,s,i){function r(n){return n instanceof s?n:new s(function(o){o(n)})}return new(s||(s=Promise))(function(n,o){function h(l){try{a(i.next(l))}catch(u){o(u)}}function c(l){try{a(i.throw(l))}catch(u){o(u)}}function a(l){l.done?n(l.value):r(l.value).then(h,c)}a((i=i.apply(t,e||[])).next())})},oi=class{constructor(t){this.messageBus=t}getTheme(){return ri(this,void 0,void 0,function*(){let{theme:t}=yield this.messageBus.sendAsync("OBR_THEME_GET_THEME",{});return t})}onChange(t){let e=s=>{t(s.theme)};return this.messageBus.send("OBR_THEME_SUBSCRIBE",{}),this.messageBus.on("OBR_THEME_EVENT_CHANGE",e),()=>{this.messageBus.send("OBR_THEME_UNSUBSCRIBE",{}),this.messageBus.off("OBR_THEME_EVENT_CHANGE",e)}}},li=oi,ft=function(t,e,s,i){function r(n){return n instanceof s?n:new s(function(o){o(n)})}return new(s||(s=Promise))(function(n,o){function h(l){try{a(i.next(l))}catch(u){o(u)}}function c(l){try{a(i.throw(l))}catch(u){o(u)}}function a(l){l.done?n(l.value):r(l.value).then(h,c)}a((i=i.apply(t,e||[])).next())})},ai=class{constructor(t){this.messageBus=t}uploadImages(t,e){return ft(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_ASSETS_UPLOAD_IMAGES",{images:t,typeHint:e})})}uploadScenes(t,e){return ft(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_ASSETS_UPLOAD_SCENES",{scenes:t,disableShowScenes:e})})}downloadImages(t,e,s){return ft(this,void 0,void 0,function*(){let{images:i}=yield this.messageBus.sendAsync("OBR_ASSETS_DOWNLOAD_IMAGES",{multiple:t,defaultSearch:e,typeHint:s},-1);return i})}downloadScenes(t,e){return ft(this,void 0,void 0,function*(){let{scenes:s}=yield this.messageBus.sendAsync("OBR_ASSETS_DOWNLOAD_SCENES",{multiple:t,defaultSearch:e},-1);return s})}},ui=ai,hi=function(t,e,s,i){function r(n){return n instanceof s?n:new s(function(o){o(n)})}return new(s||(s=Promise))(function(n,o){function h(l){try{a(i.next(l))}catch(u){o(u)}}function c(l){try{a(i.throw(l))}catch(u){o(u)}}function a(l){l.done?n(l.value):r(l.value).then(h,c)}a((i=i.apply(t,e||[])).next())})},ci=class{constructor(t){this.messageBus=t}sendMessage(t,e,s){return hi(this,void 0,void 0,function*(){yield this.messageBus.sendAsync("OBR_BROADCAST_SEND_MESSAGE",{channel:t,data:e,options:s})})}onMessage(t,e){return this.messageBus.send("OBR_BROADCAST_SUBSCRIBE",{channel:t}),this.messageBus.on(`OBR_BROADCAST_MESSAGE_${t}`,e),()=>{this.messageBus.send("OBR_BROADCAST_UNSUBSCRIBE",{channel:t}),this.messageBus.off(`OBR_BROADCAST_MESSAGE_${t}`,e)}}},di=ci,b=class{constructor(t){this._item={createdUserId:t.id,id:ve(),name:"Item",zIndex:Date.now(),lastModified:new Date().toISOString(),lastModifiedUserId:t.id,locked:!1,metadata:{},position:{x:0,y:0},rotation:0,scale:{x:1,y:1},type:"ITEM",visible:!0,layer:"POPOVER"}}createdUserId(t){return this._item.createdUserId=t,this.self()}id(t){return this._item.id=t,this.self()}name(t){return this._item.name=t,this.self()}description(t){return this._item.description=t,this.self()}lastModified(t){return this._item.lastModified=t,this.self()}zIndex(t){return this._item.zIndex=t,this.self()}lastModifiedUserId(t){return this._item.lastModifiedUserId=t,this.self()}locked(t){return this._item.locked=t,this.self()}metadata(t){return this._item.metadata=t,this.self()}position(t){return this._item.position=t,this.self()}rotation(t){return this._item.rotation=t,this.self()}scale(t){return this._item.scale=t,this.self()}visible(t){return this._item.visible=t,this.self()}attachedTo(t){return this._item.attachedTo=t,this.self()}layer(t){return this._item.layer=t,this.self()}disableHit(t){return this._item.disableHit=t,this.self()}disableAutoZIndex(t){return this._item.disableAutoZIndex=t,this.self()}disableAttachmentBehavior(t){return this._item.disableAttachmentBehavior=t,this.self()}self(){return this}},_i=class extends b{constructor(t){super(t),this._points=[],this._style={fillColor:"black",fillOpacity:1,strokeColor:"white",strokeOpacity:1,strokeWidth:5,strokeDash:[],tension:.5},this._item.name="Curve",this._item.layer="DRAWING"}points(t){return this._points=t,this.self()}style(t){return this._style=t,this.self()}fillColor(t){return this._style.fillColor=t,this.self()}fillOpacity(t){return this._style.fillOpacity=t,this.self()}strokeColor(t){return this._style.strokeColor=t,this.self()}strokeOpacity(t){return this._style.strokeOpacity=t,this.self()}strokeWidth(t){return this._style.strokeWidth=t,this.self()}strokeDash(t){return this._style.strokeDash=t,this.self()}tension(t){return this._style.tension=t,this.self()}closed(t){return this._style.closed=t,this.self()}build(){return Object.assign(Object.assign({},this._item),{type:"CURVE",points:this._points,style:this._style})}},fi=class extends b{constructor(t,e,s){super(t),this._image=e,this._grid=s,this._item.name="Image",this._text={richText:[{type:"paragraph",children:[{text:""}]}],plainText:"",style:{padding:8,fontFamily:"Roboto",fontSize:24,fontWeight:400,textAlign:"CENTER",textAlignVertical:"BOTTOM",fillColor:"white",fillOpacity:1,strokeColor:"white",strokeOpacity:1,strokeWidth:0,lineHeight:1.5},type:"PLAIN",width:"AUTO",height:"AUTO"},this._textItemType="LABEL"}text(t){return this._text=t,this.self()}textItemType(t){return this._textItemType=t,this.self()}textWidth(t){return this._text.width=t,this.self()}textHeight(t){return this._text.height=t,this.self()}richText(t){return this._text.richText=t,this.self()}plainText(t){return this._text.plainText=t,this.self()}textType(t){return this._text.type=t,this.self()}textPadding(t){return this._text.style.padding=t,this.self()}fontFamily(t){return this._text.style.fontFamily=t,this.self()}fontSize(t){return this._text.style.fontSize=t,this.self()}fontWeight(t){return this._text.style.fontWeight=t,this.self()}textAlign(t){return this._text.style.textAlign=t,this.self()}textAlignVertical(t){return this._text.style.textAlignVertical=t,this.self()}textFillColor(t){return this._text.style.fillColor=t,this.self()}textFillOpacity(t){return this._text.style.fillOpacity=t,this.self()}textStrokeColor(t){return this._text.style.strokeColor=t,this.self()}textStrokeOpacity(t){return this._text.style.strokeOpacity=t,this.self()}textStrokeWidth(t){return this._text.style.strokeWidth=t,this.self()}textLineHeight(t){return this._text.style.lineHeight=t,this.self()}build(){return Object.assign(Object.assign({},this._item),{type:"IMAGE",image:this._image,grid:this._grid,text:this._text,textItemType:this._textItemType})}},yi=class extends b{constructor(t){super(t),this._text={richText:[{type:"paragraph",children:[{text:""}]}],plainText:"",style:{padding:8,fontFamily:"Roboto",fontSize:16,fontWeight:400,textAlign:"CENTER",textAlignVertical:"MIDDLE",fillColor:"white",fillOpacity:1,strokeColor:"white",strokeOpacity:1,strokeWidth:0,lineHeight:1.5},type:"PLAIN",width:"AUTO",height:"AUTO"},this._style={backgroundColor:"#3D4051",backgroundOpacity:1,cornerRadius:8,pointerDirection:"DOWN",pointerWidth:4,pointerHeight:4},this._item.layer="TEXT",this._item.name="Label"}text(t){return this._text=t,this.self()}width(t){return this._text.width=t,this.self()}height(t){return this._text.height=t,this.self()}plainText(t){return this._text.plainText=t,this.self()}padding(t){return this._text.style.padding=t,this.self()}fontFamily(t){return this._text.style.fontFamily=t,this.self()}fontSize(t){return this._text.style.fontSize=t,this.self()}fontWeight(t){return this._text.style.fontWeight=t,this.self()}textAlign(t){return this._text.style.textAlign=t,this.self()}textAlignVertical(t){return this._text.style.textAlignVertical=t,this.self()}fillColor(t){return this._text.style.fillColor=t,this.self()}fillOpacity(t){return this._text.style.fillOpacity=t,this.self()}strokeColor(t){return this._text.style.strokeColor=t,this.self()}strokeOpacity(t){return this._text.style.strokeOpacity=t,this.self()}strokeWidth(t){return this._text.style.strokeWidth=t,this.self()}lineHeight(t){return this._text.style.lineHeight=t,this.self()}style(t){return this._style=t,this.self()}backgroundColor(t){return this._style.backgroundColor=t,this.self()}backgroundOpacity(t){return this._style.backgroundOpacity=t,this.self()}cornerRadius(t){return this._style.cornerRadius=t,this.self()}pointerWidth(t){return this._style.pointerWidth=t,this.self()}pointerHeight(t){return this._style.pointerHeight=t,this.self()}pointerDirection(t){return this._style.pointerDirection=t,this.self()}maxViewScale(t){return this._style.maxViewScale=t,this.self()}minViewScale(t){return this._style.minViewScale=t,this.self()}build(){return Object.assign(Object.assign({},this._item),{type:"LABEL",text:this._text,style:this._style})}},Ei=class extends b{constructor(t){super(t),this._style={strokeColor:"black",strokeOpacity:1,strokeWidth:5,strokeDash:[]},this._startPosition={x:0,y:0},this._endPosition={x:0,y:0},this._item.layer="DRAWING",this._item.name="Line"}style(t){return this._style=t,this.self()}strokeColor(t){return this._style.strokeColor=t,this.self()}strokeOpacity(t){return this._style.strokeOpacity=t,this.self()}strokeWidth(t){return this._style.strokeWidth=t,this.self()}strokeDash(t){return this._style.strokeDash=t,this.self()}startPosition(t){return this._startPosition=t,this.self()}endPosition(t){return this._endPosition=t,this.self()}build(){return Object.assign(Object.assign({},this._item),{type:"LINE",startPosition:this._startPosition,endPosition:this._endPosition,style:this._style})}},mi=class extends b{constructor(t){super(t),this._color="black",this._radius=20,this._item.layer="POINTER",this._item.name="Pointer"}color(t){return this._color=t,this.self()}radius(t){return this._radius=t,this.self()}build(){return Object.assign(Object.assign({},this._item),{type:"POINTER",color:this._color,radius:this._radius})}},pi=class extends b{constructor(t){super(t),this._startPosition={x:0,y:0},this._endPosition={x:0,y:0},this._measurement="",this._item.layer="RULER",this._item.name="Ruler",this._style={variant:"FILLED"}}startPosition(t){return this._startPosition=t,this.self()}endPosition(t){return this._endPosition=t,this.self()}measurement(t){return this._measurement=t,this.self()}variant(t){return this._style.variant=t,this.self()}build(){return Object.assign(Object.assign({},this._item),{type:"RULER",startPosition:this._startPosition,endPosition:this._endPosition,measurement:this._measurement,style:this._style})}},gi=class extends b{constructor(t){super(t),this._width=0,this._height=0,this._shapeType="RECTANGLE",this._style={fillColor:"black",fillOpacity:1,strokeColor:"white",strokeOpacity:1,strokeWidth:5,strokeDash:[]},this._item.layer="DRAWING",this._item.name="Shape"}width(t){return this._width=t,this.self()}height(t){return this._height=t,this.self()}shapeType(t){return this._shapeType=t,this.self()}style(t){return this._style=t,this.self()}fillColor(t){return this._style.fillColor=t,this.self()}fillOpacity(t){return this._style.fillOpacity=t,this.self()}strokeColor(t){return this._style.strokeColor=t,this.self()}strokeOpacity(t){return this._style.strokeOpacity=t,this.self()}strokeWidth(t){return this._style.strokeWidth=t,this.self()}strokeDash(t){return this._style.strokeDash=t,this.self()}build(){return Object.assign(Object.assign({},this._item),{type:"SHAPE",width:this._width,height:this._height,shapeType:this._shapeType,style:this._style})}},Oi=class extends b{constructor(t){super(t),this._text={richText:[{type:"paragraph",children:[{text:""}]}],plainText:"",style:{padding:0,fontFamily:"Roboto",fontSize:16,fontWeight:400,textAlign:"LEFT",textAlignVertical:"TOP",fillColor:"white",fillOpacity:1,strokeColor:"white",strokeOpacity:1,strokeWidth:0,lineHeight:1.5},type:"RICH",width:"AUTO",height:"AUTO"},this._item.layer="TEXT",this._item.name="Text"}text(t){return this._text=t,this.self()}width(t){return this._text.width=t,this.self()}height(t){return this._text.height=t,this.self()}richText(t){return this._text.richText=t,this.self()}plainText(t){return this._text.plainText=t,this.self()}textType(t){return this._text.type=t,this.self()}padding(t){return this._text.style.padding=t,this.self()}fontFamily(t){return this._text.style.fontFamily=t,this.self()}fontSize(t){return this._text.style.fontSize=t,this.self()}fontWeight(t){return this._text.style.fontWeight=t,this.self()}textAlign(t){return this._text.style.textAlign=t,this.self()}textAlignVertical(t){return this._text.style.textAlignVertical=t,this.self()}fillColor(t){return this._text.style.fillColor=t,this.self()}fillOpacity(t){return this._text.style.fillOpacity=t,this.self()}strokeColor(t){return this._text.style.strokeColor=t,this.self()}strokeOpacity(t){return this._text.style.strokeOpacity=t,this.self()}strokeWidth(t){return this._text.style.strokeWidth=t,this.self()}lineHeight(t){return this._text.style.lineHeight=t,this.self()}build(){return Object.assign(Object.assign({},this._item),{type:"TEXT",text:this._text})}},Ti=class extends b{constructor(t){super(t),this._commands=[],this._fillRule="nonzero",this._style={fillColor:"black",fillOpacity:1,strokeColor:"white",strokeOpacity:1,strokeWidth:5,strokeDash:[]},this._item.name="Path",this._item.layer="DRAWING"}commands(t){return this._commands=t,this.self()}fillRule(t){return this._fillRule=t,this.self()}style(t){return this._style=t,this.self()}fillColor(t){return this._style.fillColor=t,this.self()}fillOpacity(t){return this._style.fillOpacity=t,this.self()}strokeColor(t){return this._style.strokeColor=t,this.self()}strokeOpacity(t){return this._style.strokeOpacity=t,this.self()}strokeWidth(t){return this._style.strokeWidth=t,this.self()}strokeDash(t){return this._style.strokeDash=t,this.self()}build(){return Object.assign(Object.assign({},this._item),{type:"PATH",commands:this._commands,fillRule:this._fillRule,style:this._style})}},vi=class{constructor(t){this._upload={file:t,grid:{dpi:150,offset:{x:0,y:0}},name:"",rotation:0,scale:{x:1,y:1},text:{richText:[{type:"paragraph",children:[{text:""}]}],plainText:"",style:{padding:8,fontFamily:"Roboto",fontSize:24,fontWeight:400,textAlign:"CENTER",textAlignVertical:"BOTTOM",fillColor:"white",fillOpacity:1,strokeColor:"white",strokeOpacity:1,strokeWidth:0,lineHeight:1.5},type:"PLAIN",width:"AUTO",height:"AUTO"},locked:!1,textItemType:"LABEL",visible:!0}}grid(t){return this._upload.grid=t,this}dpi(t){return this._upload.grid.dpi=t,this}offset(t){return this._upload.grid.offset=t,this}name(t){return this._upload.name=t,this}description(t){return this._upload.description=t,this}rotation(t){return this._upload.rotation=t,this}scale(t){return this._upload.scale=t,this}locked(t){return this._upload.locked=t,this}visible(t){return this._upload.visible=t,this}text(t){return this._upload.text=t,this}textItemType(t){return this._upload.textItemType=t,this}textWidth(t){return this._upload.text.width=t,this}textHeight(t){return this._upload.text.height=t,this}richText(t){return this._upload.text.richText=t,this}plainText(t){return this._upload.text.plainText=t,this}textType(t){return this._upload.text.type=t,this}textPadding(t){return this._upload.text.style.padding=t,this}fontFamily(t){return this._upload.text.style.fontFamily=t,this}fontSize(t){return this._upload.text.style.fontSize=t,this}fontWeight(t){return this._upload.text.style.fontWeight=t,this}textAlign(t){return this._upload.text.style.textAlign=t,this}textAlignVertical(t){return this._upload.text.style.textAlignVertical=t,this}textFillColor(t){return this._upload.text.style.fillColor=t,this}textFillOpacity(t){return this._upload.text.style.fillOpacity=t,this}textStrokeColor(t){return this._upload.text.style.strokeColor=t,this}textStrokeOpacity(t){return this._upload.text.style.strokeOpacity=t,this}textStrokeWidth(t){return this._upload.text.style.strokeWidth=t,this}textLineHeight(t){return this._upload.text.style.lineHeight=t,this}build(){return this._upload}},Ai=class{constructor(){this._upload={name:"New Scene",fog:{filled:!1,style:{color:"#222222",strokeWidth:5}},grid:{dpi:150,scale:"5ft",style:{lineColor:"LIGHT",lineOpacity:.4,lineType:"DASHED",lineWidth:2},measurement:"CHEBYSHEV",type:"SQUARE"},items:[]}}name(t){return this._upload.name=t,this}fogFilled(t){return this._upload.fog.filled=t,this}fogColor(t){return this._upload.fog.style.color=t,this}fogStrokeWidth(t){return this._upload.fog.style.strokeWidth=t,this}gridScale(t){return this._upload.grid.scale=t,this}gridColor(t){return this._upload.grid.style.lineColor=t,this}gridOpacity(t){return this._upload.grid.style.lineOpacity=t,this}gridLineType(t){return this._upload.grid.style.lineType=t,this}gridMeasurement(t){return this._upload.grid.measurement=t,this}gridType(t){return this._upload.grid.type=t,this}items(t){return this._upload.items=t,this}baseMap(t){return this._upload.baseMap=t,this}thumbnail(t){return this._upload.thumbnail=t,this}build(){return this._upload}},me=typeof TextDecoder=="function"?new TextDecoder("utf-8",{ignoreBOM:!0}):void 0,An=typeof TextEncoder=="function"?new TextEncoder:void 0,Ri="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=",et=Array.prototype.slice.call(Ri),yt=(t=>{let e={};return t.forEach((s,i)=>e[s]=i),e})(et),Bi=/^(?:[A-Za-z\d+\/]{4})*?(?:[A-Za-z\d+\/]{2}(?:==)?|[A-Za-z\d+\/]{3}=?)?$/,P=String.fromCharCode.bind(String),Si=typeof Uint8Array.from=="function"?Uint8Array.from.bind(Uint8Array):t=>new Uint8Array(Array.prototype.slice.call(t,0)),Ie=t=>t.replace(/[^A-Za-z0-9\+\/]/g,""),Ci=t=>{let e,s,i,r,n="",o=t.length%3;for(let h=0;h<t.length;){if((s=t.charCodeAt(h++))>255||(i=t.charCodeAt(h++))>255||(r=t.charCodeAt(h++))>255)throw new TypeError("invalid character found");e=s<<16|i<<8|r,n+=et[e>>18&63]+et[e>>12&63]+et[e>>6&63]+et[e&63]}return o?n.slice(0,o-3)+"===".substring(o):n},xi=typeof btoa=="function"?t=>btoa(t):Ci,Rn=typeof Uint8Array.prototype.toBase64=="function"?t=>t.toBase64():t=>{let e=[];for(let s=0,i=t.length;s<i;s+=4096)e.push(P.apply(null,t.subarray(s,s+4096)));return xi(e.join(""))},Ii=/[\xC0-\xDF][\x80-\xBF]|[\xE0-\xEF][\x80-\xBF]{2}|[\xF0-\xF7][\x80-\xBF]{3}/g,Ni=t=>{switch(t.length){case 4:var e=(7&t.charCodeAt(0))<<18|(63&t.charCodeAt(1))<<12|(63&t.charCodeAt(2))<<6|63&t.charCodeAt(3),s=e-65536;return P((s>>>10)+55296)+P((s&1023)+56320);case 3:return P((15&t.charCodeAt(0))<<12|(63&t.charCodeAt(1))<<6|63&t.charCodeAt(2));default:return P((31&t.charCodeAt(0))<<6|63&t.charCodeAt(1))}},bi=t=>t.replace(Ii,Ni),Mi=t=>{if(t=t.replace(/\s+/g,""),!Bi.test(t))throw new TypeError("malformed base64.");t+="==".slice(2-(t.length&3));let e,s,i,r=[];for(let n=0;n<t.length;)e=yt[t.charAt(n++)]<<18|yt[t.charAt(n++)]<<12|(s=yt[t.charAt(n++)])<<6|(i=yt[t.charAt(n++)]),s===64?r.push(P(e>>16&255)):i===64?r.push(P(e>>16&255,e>>8&255)):r.push(P(e>>16&255,e>>8&255,e&255));return r.join("")},Ne=typeof atob=="function"?t=>atob(Ie(t)):Mi,Li=typeof Uint8Array.fromBase64=="function"?t=>Uint8Array.fromBase64(t):t=>Si(Ne(t).split("").map(e=>e.charCodeAt(0))),wi=me?t=>me.decode(Li(t)):t=>bi(Ne(t)),Pi=t=>Ie(t.replace(/[-_]/g,e=>e=="-"?"+":"/")),Di=t=>wi(Pi(t));function ki(){let t=new URLSearchParams(window.location.search).get("obrref"),e="",s="";if(t){let i=Di(t).split(" ");i.length===2&&(e=i[0],s=i[1])}return{origin:e,roomId:s}}var Gi=class extends b{constructor(t,e,s){super(t),this._image=e,this._grid=s,this._item.name="Billboard",this._style={}}maxViewScale(t){return this._style.maxViewScale=t,this.self()}minViewScale(t){return this._style.minViewScale=t,this.self()}build(){return Object.assign(Object.assign({},this._item),{type:"BILLBOARD",image:this._image,grid:this._grid,style:this._style})}},Ui=class extends b{constructor(t){super(t),this._item.name="Effect",this._width=0,this._height=0,this._sksl="",this._effectType="VIEWPORT",this._uniforms=[],this._blendMode="SRC_OVER"}width(t){return this._width=t,this.self()}height(t){return this._height=t,this.self()}sksl(t){return this._sksl=t,this.self()}effectType(t){return this._effectType=t,this.self()}uniforms(t){return this._uniforms=t,this.self()}blendMode(t){return this._blendMode=t,this.self()}build(){return Object.assign(Object.assign({},this._item),{type:"EFFECT",width:this._width,height:this._height,sksl:this._sksl,effectType:this._effectType,uniforms:this._uniforms,blendMode:this._blendMode})}},Wi=class extends b{constructor(t){super(t),this._sourceRadius=50,this._attenuationRadius=1800,this._falloff=1,this._innerAngle=360,this._outerAngle=360,this._lightType="PRIMARY",this._item.name="Light",this._item.layer="FOG",this._item.zIndex=0,this._item.disableAutoZIndex=!0}sourceRadius(t){return this._sourceRadius=t,this.self()}attenuationRadius(t){return this._attenuationRadius=t,this.self()}falloff(t){return this._falloff=t,this.self()}innerAngle(t){return this._innerAngle=t,this.self()}outerAngle(t){return this._outerAngle=t,this.self()}lightType(t){return this._lightType=t,this.self()}build(){return Object.assign(Object.assign({},this._item),{type:"LIGHT",sourceRadius:this._sourceRadius,attenuationRadius:this._attenuationRadius,falloff:this._falloff,innerAngle:this._innerAngle,outerAngle:this._outerAngle,lightType:this._lightType})}},Vi=class extends b{constructor(t){super(t),this._points=[],this._doubleSided=!0,this._blocking=!0,this._item.name="Wall",this._item.layer="FOG",this._item.zIndex=0,this._item.disableAutoZIndex=!0}points(t){return this._points=t,this.self()}doubleSided(t){return this._doubleSided=t,this.self()}blocking(t){return this._blocking=t,this.self()}build(){return Object.assign(Object.assign({},this._item),{type:"WALL",points:this._points,doubleSided:this._doubleSided,blocking:this._blocking})}};function Bn(t){return t.type==="BILLBOARD"}function Sn(t){return t.type==="CURVE"}function Cn(t){return t.type==="EFFECT"}function xn(t){return t.type==="IMAGE"}function In(t){return t.type==="LABEL"}function Nn(t){return t.type==="LIGHT"}function bn(t){return t.type==="LINE"}var pe;(function(t){t[t.MOVE=0]="MOVE",t[t.LINE=1]="LINE",t[t.QUAD=2]="QUAD",t[t.CONIC=3]="CONIC",t[t.CUBIC=4]="CUBIC",t[t.CLOSE=5]="CLOSE"})(pe||(pe={}));function Mn(t){return t.type==="PATH"}function Ln(t){return t.type==="POINTER"}function wn(t){return t.type==="RULER"}function Pn(t){return t.type==="SHAPE"}function Dn(t){return t.type==="TEXT"}function kn(t){return"text"in t}function Gn(t){return"children"in t}function Un(t){return t.type==="WALL"}function ge(t,e){return Math.round(t/e)*e}function Oe(t,e){return Math.floor(t/e)*e}function jt(t){return t*(Math.PI/180)}function Hi(t){return t*(180/Math.PI)}function Te(t,e,s){return t*(1-s)+e*s}var Wn=class{static magnitudeSquared(t){return t.x*t.x+t.y*t.y}static magnitude(t){let e=Math.sqrt(this.magnitudeSquared(t));return isNaN(e)?0:e}static normalize(t){let e=this.magnitude(t);return e===0?{x:0,y:0}:this.divide(t,e)}static dot(t,e){return t.x*e.x+t.y*e.y}static subtract(t,e){return typeof e=="number"?{x:t.x-e,y:t.y-e}:{x:t.x-e.x,y:t.y-e.y}}static add(t,e){return typeof e=="number"?{x:t.x+e,y:t.y+e}:{x:t.x+e.x,y:t.y+e.y}}static multiply(t,e){return typeof e=="number"?{x:t.x*e,y:t.y*e}:{x:t.x*e.x,y:t.y*e.y}}static divide(t,e){return typeof e=="number"?{x:t.x/e,y:t.y/e}:{x:t.x/e.x,y:t.y/e.y}}static rotate(t,e,s){let i=Math.cos(jt(s)),r=Math.sin(jt(s)),n=this.subtract(t,e);return{x:e.x+i*n.x-r*n.y,y:e.y+r*n.x+i*n.y}}static min(t,e){return typeof e=="number"?{x:Math.min(t.x,e),y:Math.min(t.y,e)}:{x:Math.min(t.x,e.x),y:Math.min(t.y,e.y)}}static componentMin(t){return t.x<t.y?t.x:t.y}static max(t,e){return typeof e=="number"?{x:Math.max(t.x,e),y:Math.max(t.y,e)}:{x:Math.max(t.x,e.x),y:Math.max(t.y,e.y)}}static componentMax(t){return t.x>t.y?t.x:t.y}static roundTo(t,e){return{x:ge(t.x,e.x),y:ge(t.y,e.y)}}static floorTo(t,e){return{x:Oe(t.x,e.x),y:Oe(t.y,e.y)}}static sign(t){return{x:Math.sign(t.x),y:Math.sign(t.y)}}static abs(t){return{x:Math.abs(t.x),y:Math.abs(t.y)}}static pow(t,e){return typeof e=="number"?{x:Math.pow(t.x,e),y:Math.pow(t.y,e)}:{x:Math.pow(t.x,e.x),y:Math.pow(t.y,e.y)}}static clamp(t,e,s){return{x:Math.min(Math.max(t.x,e),s),y:Math.min(Math.max(t.y,e),s)}}static boundingBox(t){let e=Number.MAX_SAFE_INTEGER,s=Number.MIN_SAFE_INTEGER,i=Number.MAX_SAFE_INTEGER,r=Number.MIN_SAFE_INTEGER;for(let c of t)e=c.x<e?c.x:e,s=c.x>s?c.x:s,i=c.y<i?c.y:i,r=c.y>r?c.y:r;let n=s-e,o=r-i,h={x:(e+s)/2,y:(i+r)/2};return{min:{x:e,y:i},max:{x:s,y:r},width:n,height:o,center:h}}static pointInPolygon(t,e){let s=this.boundingBox(e);if(t.x<s.min.x||t.x>s.max.x||t.y<s.min.y||t.y>s.max.y)return!1;let i=!1;for(let r=0,n=e.length-1;r<e.length;n=r++){let o=e[r].y>t.y,h=e[n].y>t.y;o!==h&&t.x<(e[n].x-e[r].x)*(t.y-e[r].y)/(e[n].y-e[r].y)+e[r].x&&(i=!i)}return i}static compare(t,e,s){return this.magnitudeSquared(this.subtract(t,e))<s*s}static distance(t,e){return this.magnitude(this.subtract(t,e))}static lerp(t,e,s){return{x:Te(t.x,e.x,s),y:Te(t.y,e.y,s)}}static centroid(t){let e={x:0,y:0};for(let s of t)e.x+=s.x,e.y+=s.y;return t.length>0&&(e={x:e.x/t.length,y:e.y/t.length}),e}},Vn=class X{static inverse(e){let[s,i,r,n,o,h,c,a,l]=e,u=s*(o*l-a*h)-i*(n*l-h*c)+r*(n*a-o*c);if(Math.abs(u)<1e-14)return e;let f=1/u,E=(o*l-a*h)*f,p=(r*a-i*l)*f,O=(i*h-r*o)*f,m=(h*c-n*l)*f,g=(s*l-r*c)*f,d=(n*r-s*h)*f,y=(n*a-c*o)*f,I=(c*i-s*a)*f,_=(s*o-n*i)*f;return[E,p,O,m,g,d,y,I,_]}static multiply(e,s){return[e[0]*s[0]+e[1]*s[3]+e[2]*s[6],e[0]*s[1]+e[1]*s[4]+e[2]*s[7],e[0]*s[2]+e[1]*s[5]+e[2]*s[8],e[3]*s[0]+e[4]*s[3]+e[5]*s[6],e[3]*s[1]+e[4]*s[4]+e[5]*s[7],e[3]*s[2]+e[4]*s[5]+e[5]*s[8],e[6]*s[0]+e[7]*s[3]+e[8]*s[6],e[6]*s[1]+e[7]*s[4]+e[8]*s[7],e[6]*s[2]+e[7]*s[5]+e[8]*s[8]]}static fromPosition(e){return[1,0,e.x,0,1,e.y,0,0,1]}static fromRotation(e){let s=jt(e);return[Math.cos(s),-Math.sin(s),0,Math.sin(s),Math.cos(s),0,0,0,1]}static fromScale(e){return[e.x,0,0,0,e.y,0,0,0,1]}static fromItem(e){let s=X.fromPosition(e.position),i=X.fromScale(e.scale),r=X.fromRotation(e.rotation);return X.multiply(X.multiply(s,r),i)}static decompose(e){let[s,i,r,n,o,h]=e,c=s*o-n*i,a={position:{x:r,y:h},rotation:0,scale:{x:1,y:1}};if(s!=0||n!=0){var l=Math.sqrt(s*s+n*n);a.rotation=n>0?Math.acos(s/l):-Math.acos(s/l),a.scale={x:l,y:c/l}}else if(i!=0||o!=0){var u=Math.sqrt(i*i+o*o);a.rotation=Math.PI/2-(o>0?Math.acos(-i/u):-Math.acos(i/u)),a.scale={x:c/u,y:u}}return a.rotation=Hi(a.rotation),a}},Ft=ki(),T=new Es(Ft.origin,Ft.roomId),ji=new as(T),x=new os(T),Fi=new si(T),Yi=new ps(T),zi=new Ws(T),Ki=new Hs(T),Qi=new Fs(T),$i=new zs(T),Xi=new Qs(T),Zi=new Xs(T),qi=new Js(T),Ji=new ni(T),tn=new li(T),en=new ui(T),sn=new di(T),nn={onReady:t=>{T.ready?t():T.once("OBR_READY",()=>t())},get isReady(){return T.ready},viewport:ji,player:x,party:Fi,notification:Yi,scene:zi,contextMenu:Ki,tool:Qi,popover:$i,modal:Xi,action:Zi,interaction:qi,room:Ji,theme:tn,assets:en,broadcast:sn,isAvailable:!!Ft.origin};function Hn(t,e){return new Gi(x,t,e)}function jn(){return new _i(x)}function Fn(){return new Ui(x)}function Yn(t,e){return new fi(x,t,e)}function zn(){return new yi(x)}function Kn(){return new Wi(x)}function Qn(){return new Ei(x)}function $n(){return new mi(x)}function Xn(){return new pi(x)}function Zn(){return new gi(x)}function qn(){return new Oi(x)}function Jn(){return new Ti(x)}function tr(){return new Vi(x)}function er(t){return new vi(t)}function sr(){return new Ai}var ir=nn;
return {OBR:ir,buildLabel:zn,buildCurve:jn,buildImage:Yn,buildEffect:Fn}}
