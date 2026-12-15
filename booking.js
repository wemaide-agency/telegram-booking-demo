// This deterministic model uses a single schedule and one operator.
// The request ID binds each operator decision to a particular hold.
function createSchedule() {
  const slots = ["09:00", "10:00", "11:00", "13:30", "15:00", "16:30"];
  const customers = ["Alex", "Sam"];
  const appointments = new Map();
  const holds = new Map();
  let sequence = 0;

  function agenda() {
    return slots.map(time => {
      const pending = [...holds.values()].find(h => h.time === time);
      const owner = customers.find(name => appointments.get(name) === time);
      if (owner) return { time, status: "confirmed", customer: owner };
      if (pending) return { time, status: "held", customer: pending.customer, id: pending.id };
      return { time, status: "free" };
    });
  }

  function visit(customer) {
    const time = appointments.get(customer);
    if (!time) return null;
    // All sample visits occur after 01:00 on one UTC day.
    const [hour, minute] = time.split(":");
    return { time, reminder: String(Number(hour) - 1).padStart(2, "0") + ":" + minute };
  }

  function request(customer, time) {
    if (!customers.includes(customer) || !slots.includes(time)) return { error: "Invalid request" };
    if (holds.has(customer)) return { error: "A request is already pending" };
    if (!agenda().some(row => row.time === time && row.status === "free")) {
      return { error: "Time is no longer available" };
    }
    const id = ++sequence;
    holds.set(customer, { id, customer, time });
    return { id };
  }

  function decide(id, decision) {
    if (!["confirm", "decline"].includes(decision)) return { error: "Invalid decision" };
    const hold = [...holds.values()].find(item => item.id === id);
    if (!hold) return { error: "This request is no longer active" };
    holds.delete(hold.customer);
    if (decision === "confirm") appointments.set(hold.customer, hold.time);
    return { customer: hold.customer, visit: visit(hold.customer) };
  }

  function cancel(customer) {
    if (holds.has(customer)) return { error: "Resolve the pending request first" };
    return { cancelled: appointments.delete(customer) };
  }

  return { agenda, visit, request, decide, cancel };
}

if (typeof module !== "undefined") module.exports = { createSchedule };
