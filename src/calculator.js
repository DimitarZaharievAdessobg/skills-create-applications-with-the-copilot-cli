#!/usr/bin/env node

// Supported operations: addition (+), subtraction (-), multiplication (*), division (/),
// modulo (%), exponentiation (**), and square root (sqrt).
function requireFiniteOperands(...operands) {
  if (!operands.every(Number.isFinite)) {
    throw new Error("Both operands must be finite numbers.");
  }
}

function modulo(a, b) {
  requireFiniteOperands(a, b);
  if (b === 0) {
    throw new Error("Cannot calculate modulo by zero.");
  }
  return a % b;
}

function power(base, exponent) {
  requireFiniteOperands(base, exponent);
  return base ** exponent;
}

function squareRoot(n) {
  requireFiniteOperands(n);
  if (n < 0) {
    throw new Error("Cannot calculate the square root of a negative number.");
  }
  return Math.sqrt(n);
}

function calculate(left, operator, right) {
  if (operator === "sqrt") {
    return squareRoot(left);
  }
  if (operator === "%") {
    return modulo(left, right);
  }
  if (operator === "**") {
    return power(left, right);
  }

  requireFiniteOperands(left, right);
  switch (operator) {
    case "+":
      return left + right;
    case "-":
      return left - right;
    case "*":
      return left * right;
    case "/":
      if (right === 0) {
        throw new Error("Cannot divide by zero.");
      }
      return left / right;
    default:
      throw new Error(`Unsupported operation: ${operator}`);
  }
}

function main(args) {
  if (args[0] === "sqrt") {
    if (args.length !== 2) {
      throw new Error("Usage: node src/calculator.js sqrt <number>");
    }
    if (args[1].trim() === "") {
      throw new Error("Both operands must be finite numbers.");
    }
    console.log(calculate(Number(args[1]), "sqrt"));
    return;
  }

  if (args.length !== 3) {
    throw new Error("Usage: node src/calculator.js <number> <+|-|*|/|%|**> <number>");
  }

  const [leftInput, operator, rightInput] = args;
  if (leftInput.trim() === "" || rightInput.trim() === "") {
    throw new Error("Both operands must be finite numbers.");
  }

  const result = calculate(Number(leftInput), operator, Number(rightInput));
  console.log(result);
}

if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exitCode = 1;
  }
}

module.exports = { calculate, modulo, power, squareRoot };
