export function check(value, message = "Invalid request", status = 400) {
  if (!value) throw Object.assign(new Error(message), { publicStatus: status });
}
export function string(input, max, min = 1) {
  check(
    typeof input === "string" &&
      input.trim().length >= min &&
      input.trim().length <= max,
    "Check the required fields and their lengths.",
  );
  return input.trim();
}
export function id(v) {
  check(/^[a-f0-9]{24}$/.test(v), "Invalid ID");
  return v;
}
export function allowed(v, options) {
  check(options.includes(v), "Choose a supported value.");
  return v;
}
export function visible({ owner, ...home }, user) {
  return { ...home, mine: owner === user };
}
