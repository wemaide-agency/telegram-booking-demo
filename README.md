# Telegram booking demo

What should happen to an existing appointment when a customer asks to move it? This small, dependency-free simulator lets you play two customers and one operator on the same schedule. It models decisions a Telegram bot or Mini App would hand to a booking service.

**[Try the single-customer walkthrough online](https://wemaide.com/insights/telegram-booking-bot#booking-demo)** · [Read the implementation guide](https://wemaide.com/insights/telegram-booking-bot)

## Try it in 60 seconds

Download the ZIP, extract it and open `index.html` in a browser. Keep `booking.js` alongside it. No server, bot token or install is needed.

1. As Alex, request **10:00**. Switch to Sam. The slot disappears while the operator reviews the request.
2. Confirm Alex’s request. Switch back to Alex and check the **09:00** reminder.
3. Request a move to **13:30**. Sam can choose neither time while the move is pending.
4. Decline the move. Alex keeps **10:00** and the original reminder.
5. Request the move again and confirm. Sam can now select **10:00**. Alex’s reminder moves to **12:30**.

## What changes on each decision

| Event | Original time | Requested time | Reminder |
| --- | --- | --- | --- |
| First request | — | Held | None |
| Confirm | — | Booked | One hour before visit |
| Request a move | Booked | Held | Unchanged |
| Decline a move | Booked | Released | Unchanged |
| Confirm a move | Released | Booked | Recalculated |
| Cancel | Released | — | Removed |

## Run the tests

With Node.js 20 or newer, run `node --test booking.test.js`. The tests cover competing requests, stale decisions, invalid input, rescheduling, cancellation and out-of-order review.

```js
const { createSchedule } = require("./booking.js");
const day = createSchedule();
const hold = day.request("Alex", "10:00");
day.request("Sam", "10:00"); // error: the slot is held
day.decide(hold.id, "confirm");
console.log(day.visit("Alex")); // { time: '10:00', reminder: '09:00' }
```

## Implementation limits

One browser tab holds a fictional UTC day in memory. The example computes reminder times without sending messages. It has no Telegram, calendar or database connection. Reloading clears everything.

For a real bot, bind actions to authenticated users and authorized operators. Use durable request IDs, expiring holds and a database transaction to enforce availability across workers. Save reminder jobs against the booking revision so outdated jobs can be discarded. The tests here exercise sequential actions in one process, not concurrent database writes.

Built by [WeMAIde](https://wemaide.com/about) · [Telegram development](https://wemaide.com/services/telegram-bot-development) · [MIT license](LICENSE)
