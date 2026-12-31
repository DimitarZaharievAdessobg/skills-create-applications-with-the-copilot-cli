const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const { test } = require("node:test");
const {
  calculate,
  modulo,
  power,
  squareRoot,
  sine,
  cosine,
  tangent,
  logarithm,
  naturalLogarithm,
  factorial,
  constants,
} = require("../calculator.js");

const calculatorPath = path.join(__dirname, "..", "calculator.js");

test("calculates the examples shown in the basic operations image", () => {
  const examples = [
    [2, "+", 3, 5],
    [10, "-", 4, 6],
    [45, "*", 2, 90],
    [20, "/", 5, 4],
  ];

  for (const [left, operator, right, expected] of examples) {
    assert.equal(calculate(left, operator, right), expected);
  }
});

test("calculates the examples shown in the extended operations image", () => {
  assert.equal(modulo(5, 2), 1);
  assert.equal(power(2, 3), 8);
  assert.equal(squareRoot(16), 4);
});

test("provides pi and e constants", () => {
  assert.equal(constants.pi, Math.PI);
  assert.equal(constants.e, Math.E);
  assert.equal(calculate(constants.pi, "*", 2), Math.PI * 2);
  assert.equal(calculate(constants.e, "**", 2), Math.E ** 2);
});

test("supports negative and fractional operands for every operation", () => {
  assert.equal(calculate(-3, "+", 0.5), -2.5);
  assert.equal(calculate(-3, "-", 0.5), -3.5);
  assert.equal(calculate(-3, "*", 0.5), -1.5);
  assert.equal(calculate(-3, "/", 0.5), -6);
});

test("calculates modulo with positive and negative operands", () => {
  assert.equal(modulo(10, 3), 1);
  assert.equal(calculate(10, "%", 3), 1);
  assert.equal(modulo(-10, 3), -1);
});

test("rejects modulo by zero", () => {
  assert.throws(() => modulo(10, 0), /Cannot calculate modulo by zero/);
  assert.throws(() => calculate(10, "%", 0), /Cannot calculate modulo by zero/);
});

test("calculates powers with positive, zero, and negative exponents", () => {
  assert.equal(power(2, 3), 8);
  assert.equal(calculate(2, "**", 3), 8);
  assert.equal(power(5, 0), 1);
  assert.equal(power(2, -2), 0.25);
});

test("calculates square roots and rejects negative inputs", () => {
  assert.equal(squareRoot(9), 3);
  assert.equal(calculate(9, "sqrt"), 3);
  assert.equal(squareRoot(0), 0);
  assert.equal(squareRoot(2.25), 1.5);
  assert.throws(() => squareRoot(-1), /square root of a negative number/);
  assert.throws(
    () => calculate(-1, "sqrt"),
    /square root of a negative number/,
  );
});

test("calculates trigonometric functions in radians", () => {
  assert.equal(sine(0), 0);
  assert.equal(cosine(0), 1);
  assert.ok(Math.abs(tangent(Math.PI / 4) - 1) < 1e-12);
  assert.equal(calculate(0, "sin"), 0);
  assert.equal(calculate(0, "cos"), 1);
  assert.ok(Math.abs(calculate(Math.PI / 4, "tan") - 1) < 1e-12);
});

test("calculates base-10 and natural logarithms", () => {
  assert.equal(logarithm(100), 2);
  assert.equal(calculate(100, "log"), 2);
  assert.ok(Math.abs(naturalLogarithm(Math.E) - 1) < 1e-12);
  assert.ok(Math.abs(calculate(Math.E, "ln") - 1) < 1e-12);
  assert.throws(() => logarithm(0), /logarithm of a number less than or equal to zero/);
  assert.throws(() => calculate(-1, "ln"), /logarithm of a number less than or equal to zero/);
});

test("calculates factorials and rejects invalid inputs", () => {
  assert.equal(factorial(0), 1);
  assert.equal(factorial(5), 120);
  assert.equal(calculate(6, "factorial"), 720);
  assert.equal(calculate(6, "!"), 720);
  assert.throws(() => factorial(-1), /non-negative integer/);
  assert.throws(() => factorial(1.5), /non-negative integer/);
  assert.throws(() => factorial(171), /too large/);
});

test("rejects division by positive or negative zero", () => {
  assert.throws(() => calculate(1, "/", 0), /Cannot divide by zero/);
  assert.throws(() => calculate(1, "/", -0), /Cannot divide by zero/);
});

test("rejects unsupported operations", () => {
  assert.throws(() => calculate(1, "^", 2), /Unsupported operation: \^/);
});

test("rejects non-finite operands", () => {
  for (const value of [NaN, Infinity, -Infinity]) {
    assert.throws(
      () => calculate(value, "+", 1),
      /Both operands must be finite numbers/,
    );
    assert.throws(
      () => calculate(1, "+", value),
      /Both operands must be finite numbers/,
    );
  }

  assert.throws(() => modulo(NaN, 2), /finite numbers/);
  assert.throws(() => power(2, Infinity), /finite numbers/);
  assert.throws(() => squareRoot(Infinity), /finite numbers/);
});

test("CLI prints results for the binary operations", () => {
  const examples = [
    [["2", "+", "3"], "5"],
    [["10", "-", "4"], "6"],
    [["45", "*", "2"], "90"],
    [["20", "/", "5"], "4"],
    [["5", "%", "2"], "1"],
    [["10", "%", "3"], "1"],
    [["2", "**", "3"], "8"],
  ];

  for (const [args, expected] of examples) {
    const result = spawnSync(process.execPath, [calculatorPath, ...args], {
      encoding: "utf8",
    });

    assert.equal(result.status, 0);
    assert.equal(result.stdout.trim(), expected);
    assert.equal(result.stderr, "");
  }
});

test("CLI prints the square root results shown in the examples", () => {
  for (const [args, expected] of [
    [["sqrt", "9"], "3"],
    [["sqrt", "16"], "4"],
  ]) {
    const result = spawnSync(process.execPath, [calculatorPath, ...args], {
      encoding: "utf8",
    });

    assert.equal(result.status, 0);
    assert.equal(result.stdout.trim(), expected);
    assert.equal(result.stderr, "");
  }
});

test("CLI prints constants and supports constants in expressions", () => {
  const examples = [
    [["pi"], String(Math.PI)],
    [["e"], String(Math.E)],
    [["pi", "*", "2"], String(Math.PI * 2)],
    [["e", "**", "2"], String(Math.E ** 2)],
    [["sin", "pi"], String(Math.sin(Math.PI))],
  ];

  for (const [args, expected] of examples) {
    const result = spawnSync(process.execPath, [calculatorPath, ...args], {
      encoding: "utf8",
    });

    assert.equal(result.status, 0);
    assert.equal(result.stdout.trim(), expected);
    assert.equal(result.stderr, "");
  }
});

test("CLI prints scientific operation results", () => {
  const examples = [
    [["sin", "0"], "0"],
    [["cos", "0"], "1"],
    [["log", "100"], "2"],
    [["ln", "1"], "0"],
    [["factorial", "5"], "120"],
    [["!", "6"], "720"],
  ];

  for (const [args, expected] of examples) {
    const result = spawnSync(process.execPath, [calculatorPath, ...args], {
      encoding: "utf8",
    });

    assert.equal(result.status, 0);
    assert.equal(result.stdout.trim(), expected);
    assert.equal(result.stderr, "");
  }
});

test("CLI reports invalid input and arithmetic errors", () => {
  const invalidCases = [
    { args: ["1", "/", "0"], message: /Cannot divide by zero/ },
    { args: ["1", "%", "0"], message: /Cannot calculate modulo by zero/ },
    { args: ["sqrt", "-1"], message: /square root of a negative number/ },
    { args: ["log", "0"], message: /logarithm of a number less than or equal to zero/ },
    { args: ["ln", "-1"], message: /logarithm of a number less than or equal to zero/ },
    { args: ["factorial", "-1"], message: /non-negative integer/ },
    { args: ["!", "1.5"], message: /non-negative integer/ },
    { args: ["one", "+", "2"], message: /finite numbers/ },
    { args: ["", "+", "2"], message: /finite numbers/ },
    { args: ["1", "+"], message: /Usage:/ },
    { args: ["1", "+", "2", "3"], message: /Usage:/ },
    { args: ["sqrt"], message: /Usage:/ },
  ];

  for (const { args, message } of invalidCases) {
    const result = spawnSync(process.execPath, [calculatorPath, ...args], {
      encoding: "utf8",
    });

    assert.equal(result.status, 1);
    assert.match(result.stderr, message);
    assert.equal(result.stdout, "");
  }
});
