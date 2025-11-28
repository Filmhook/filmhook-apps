export default function transformer(file, api) {
  const j = api.jscodeshift;
  const root = j(file.source);

  const mappings = [
    // Old components/Screens → new src/screens
    { from: 'components/Screens/AllSearchScreen/',   to: 'src/screens/marketplace/' },
    { from: 'components/Screens/AuditionScreen/',    to: 'src/screens/auditions/' },
    { from: 'components/Screens/ChatScreen/',        to: 'src/screens/chat/' },
    { from: 'components/Screens/HomeScreen/',        to: 'src/screens/home/' },
    { from: 'components/Screens/NavigationScreen/',  to: 'src/screens/settings/' },
    { from: 'components/Screens/UserProfileScreen/', to: 'src/screens/profile/' },
    { from: 'components/Screens/UsersLogState/',     to: 'src/screens/auth/' },
    { from: 'components/Screens/PaymentScreen/',     to: 'src/screens/payments/' },

    // Reusable
    { from: 'components/reuse_component/',           to: 'src/components/shared/' },

    // If you moved root Screens to src/legacy or src/screens/...
    { from: 'components/Screens/',                   to: 'src/legacy/Screens/' },
  ];

  const extMappings = [
    // Change imports that still point to .js files you renamed to .jsx
    { from: '.js', to: '.jsx' },
  ];

  const rewritePath = (value) => {
    if (typeof value !== 'string') return value;
    let next = value;

    mappings.forEach(({ from, to }) => {
      if (next.includes(from)) next = next.replace(from, to);
    });

    // only touch extension if it ends in .js and the actual file was renamed
    extMappings.forEach(({ from, to }) => {
      if (next.endsWith(from)) next = next.slice(0, -from.length) + to;
    });

    return next;
  };

  const updateSource = (node) => {
    const oldVal = node.source && node.source.value;
    if (!oldVal || typeof oldVal !== 'string') return;
    const newVal = rewritePath(oldVal);
    if (newVal !== oldVal) node.source.value = newVal;
  };

  root.find(j.ImportDeclaration).forEach(p => updateSource(p.value));

  root.find(j.ExportNamedDeclaration, { source: { type: 'Literal' } })
      .forEach(p => updateSource(p.value));

  root.find(j.ExportAllDeclaration).forEach(p => updateSource(p.value));

  return root.toSource();
}
