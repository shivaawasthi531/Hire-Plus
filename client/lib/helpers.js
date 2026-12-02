export function roleHome(role) {
  if (role === "admin") return "/admin";
  if (role === "recruiter") return "/recruiter/jobs";
  return "/student/jobs";
}

export function isStudentProfileComplete(user) {
  return Boolean(
    user
      && user.role === "student"
      && user.name?.trim()
      && String(user.cgpa).trim() !== ""
      && Number.isFinite(Number(user.cgpa))
      && user.cgpa !== null
      && user.cgpa !== undefined
      && user.branch?.trim()
      && user.targetRole?.trim()
      && user.preferredLocation?.trim()
      && user.resume
  );
}

export function formatDate(value) {
  if (!value) return "Recently";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export function unwrap(response, key) {
  const data = response?.data?.data || {};
  return key ? data[key] : data;
}
