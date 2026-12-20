import { u as useAuth, r as reactExports, bU as getCachedPublicMemberProfile, bV as fetchPublicMemberProfiles } from "./index-D2h1O0-s.js";
function useMemberProfiles(memberUids) {
  const { user } = useAuth();
  const uidsKey = reactExports.useMemo(
    () => Array.from(new Set(memberUids.map((u) => u.trim()).filter(Boolean))).sort().join("|"),
    [memberUids]
  );
  const [profiles, setProfiles] = reactExports.useState(() => {
    const initial = {};
    if (uidsKey) {
      for (const uid of uidsKey.split("|")) {
        const cached = getCachedPublicMemberProfile(uid);
        if (cached) initial[uid] = cached;
      }
    }
    return initial;
  });
  reactExports.useEffect(() => {
    var _a;
    if (!uidsKey) {
      setProfiles({});
      return;
    }
    const uids = uidsKey.split("|");
    const seeded = {};
    for (const uid of uids) {
      const cached = getCachedPublicMemberProfile(uid);
      if (cached) {
        seeded[uid] = cached;
      } else if (user && user.uid === uid) {
        seeded[uid] = {
          uid: user.uid,
          displayName: user.displayName || ((_a = user.email) == null ? void 0 : _a.split("@")[0]) || "You",
          photoURL: user.photoURL ?? void 0
        };
      }
    }
    setProfiles(seeded);
    if (!user) return;
    let cancelled = false;
    void fetchPublicMemberProfiles(uids).then((fetched) => {
      if (cancelled) return;
      setProfiles((prev) => ({
        ...prev,
        ...fetched
      }));
    });
    return () => {
      cancelled = true;
    };
  }, [uidsKey, user]);
  return profiles;
}
export {
  useMemberProfiles as u
};
