#!/usr/bin/env node

// Supported operations: addition (+), subtraction (-), multiplication (*), division (/),
// modulo (%), exponentiation (**), square root (sqrt), scientific unary operations,
// and factorial (!).
const constants = {
  pi: Math.PI,
  e: Math.E,
};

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

function sine(n) {
  requireFiniteOperands(n);
  return Math.sin(n);
}

function cosine(n) {
  requireFiniteOperands(n);
  return Math.cos(n);
}

function tangent(n) {
  requireFiniteOperands(n);
  return Math.tan(n);
}

function logarithm(n) {
  requireFiniteOperands(n);
  if (n <= 0) {
    throw new Error("Cannot calculate a logarithm of a number less than or equal to zero.");
  }
  return Math.log10(n);
}

function naturalLogarithm(n) {
  requireFiniteOperands(n);
  if (n <= 0) {
    throw new Error("Cannot calculate a logarithm of a number less than or equal to zero.");
  }
  return Math.log(n);
}

function factorial(n) {
  requireFiniteOperands(n);
  if (!Number.isInteger(n) || n < 0) {
    throw new Error("Factorial requires a non-negative integer.");
  }
  if (n > 170) {
    throw new Error("Factorial is too large to represent as a finite number.");
  }

  let result = 1;
  for (let i = 2; i <= n; i += 1) {
    result *= i;
  }
  return result;
}

function calculate(left, operator, right) {
  if (operator === "sqrt") {
    return squareRoot(left);
  }
  if (operator === "sin") {
    return sine(left);
  }
  if (operator === "cos") {
    return cosine(left);
  }
  if (operator === "tan") {
    return tangent(left);
  }
  if (operator === "log") {
    return logarithm(left);
  }
  if (operator === "ln") {
    return naturalLogarithm(left);
  }
  if (operator === "factorial" || operator === "!") {
    return factorial(left);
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
  if (args.length === 1 && Object.hasOwn(constants, args[0].toLowerCase())) {
    console.log(constants[args[0].toLowerCase()]);
    return;
  }

  const scientificOperations = new Set([
    "sqrt",
    "sin",
    "cos",
    "tan",
    "log",
    "ln",
    "factorial",
    "!",
  ]);

  if (scientificOperations.has(args[0])) {
    if (args.length !== 2) {
      throw new Error(
        "Usage: node src/calculator.js <sqrt|sin|cos|tan|log|ln|factorial|!> <number>",
      );
    }
    if (args[1].trim() === "") {
      throw new Error("Both operands must be finite numbers.");
    }
    console.log(calculate(parseOperand(args[1]), args[0]));
    return;
  }

  if (args.length !== 3) {
    throw new Error("Usage: node src/calculator.js <number> <+|-|*|/|%|**> <number>");
  }

  const [leftInput, operator, rightInput] = args;
  if (leftInput.trim() === "" || rightInput.trim() === "") {
    throw new Error("Both operands must be finite numbers.");
  }

  const leftValue = parseOperand(leftInput);
  const rightValue = parseOperand(rightInput);
  const result = calculate(leftValue, operator, rightValue);
  console.log(result);
}

function parseOperand(input) {
  const normalizedInput = input.trim();
  if (Object.hasOwn(constants, normalizedInput.toLowerCase())) {
    return constants[normalizedInput.toLowerCase()];
  }
  return Number(normalizedInput);
}

if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exitCode = 1;
  }
}

module.exports = {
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
};
