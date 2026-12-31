const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const { test } = require("node:test");
const { calculate } = require("../calculator.js");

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

test("supports negative and fractional operands for every operation", () => {
  assert.equal(calculate(-3, "+", 0.5), -2.5);
  assert.equal(calculate(-3, "-", 0.5), -3.5);
  assert.equal(calculate(-3, "*", 0.5), -1.5);
  assert.equal(calculate(-3, "/", 0.5), -6);
});

test("rejects division by positive or negative zero", () => {
  assert.throws(() => calculate(1, "/", 0), /Cannot divide by zero/);
  assert.throws(() => calculate(1, "/", -0), /Cannot divide by zero/);
});

test("rejects unsupported operations", () => {
  assert.throws(() => calculate(1, "%", 2), /Unsupported operation: %/);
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
});

test("CLI prints results for the four basic operations", () => {
  const examples = [
    [["2", "+", "3"], "5"],
    [["10", "-", "4"], "6"],
    [["45", "*", "2"], "90"],
    [["20", "/", "5"], "4"],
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

test("CLI reports invalid input and division by zero", () => {
  const invalidCases = [
    { args: ["1", "/", "0"], message: /Cannot divide by zero/ },
    { args: ["1", "%", "2"], message: /Unsupported operation/ },
    { args: ["one", "+", "2"], message: /finite numbers/ },
    { args: ["", "+", "2"], message: /finite numbers/ },
    { args: ["1", "+"], message: /Usage:/ },
    { args: ["1", "+", "2", "3"], message: /Usage:/ },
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
