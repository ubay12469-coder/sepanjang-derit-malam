export function createLanSync(roleId, onRemoteState) {
  const channel = new BroadcastChannel('sepanjang-derit-malam-lan');
  let lastSent = 0;

  channel.onmessage = (event) => {
    const data = event.data;
    if (!data || data.sender === roleId) return;
    onRemoteState(data);
  };

  function sendState(payload, force = false) {
    const now = performance.now();
    if (!force && now - lastSent < 80) return;
    lastSent = now;

    channel.postMessage({
      sender: roleId,
      ...payload,
    });
  }

  function setRole(newRoleId) {
    roleId = newRoleId;
  }

  function close() {
    channel.close();
  }

  return { sendState, setRole, close };
}
