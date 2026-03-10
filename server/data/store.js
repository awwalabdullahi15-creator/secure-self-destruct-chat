const users = [];
let messages = [];
let pendingOtps = [];

module.exports = {
  users,
  getMessages: () => messages,
  setMessages: (newMessages) => {
    messages = newMessages;
  },
  pendingOtps,
};