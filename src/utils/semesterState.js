/** Apply an event edit response to the currently visible events. */
export function mergeSemesterEventResponse(events, id, requested, saved) {
    // A metadata response may predate a queued completion or subject rename.
    const changed = Object.fromEntries(Object.keys(requested).map(key => [key,saved[key]]));
    return events.map(event => event.id === id ? {...event,...changed} : event);
}
