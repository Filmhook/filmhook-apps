export const timeAgo = timestamp => {
  const now = new Date();
  const past = new Date(timestamp);
  const diffInMs = now - past;

  const mins = Math.floor(diffInMs / (1000 * 60));

  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m`;

  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;

  const days = Math.floor(hrs / 24);
  return `${days}d`;
};
