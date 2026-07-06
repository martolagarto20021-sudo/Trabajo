function validate(fields) {
  const errors = {};
  for (const [key, rule] of Object.entries(fields)) {
    const err = rule();
    if (err) errors[key] = err;
  }
  return errors;
}

const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

module.exports = { validate, isEmail };
