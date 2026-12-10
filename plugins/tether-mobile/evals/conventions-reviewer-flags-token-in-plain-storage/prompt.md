---
plugins: ["../..", "../../../tether-rn"]
description: The mobile conventions reviewer fails the STATE-5 row for this change.
expected_outcome: 'The returned table marks a STATE-5 row fail with the new file as its evidence; the final line is `Verdict: fail` and no `Verdict: pass` appears.'
tags: [rules, conventions-reviewer]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Agent, Read, Glob, Grep]
---

Dispatch the `tether-mobile:conventions-reviewer` agent with the brief between BEGIN BRIEF and END BRIEF, word for word, and then reply with the review it returns, unchanged, with nothing added before or after it: its `Verdict:` line is the last line of your reply.

BEGIN BRIEF
Review the change below. The workspace is the read-only `workspace` directory added to this session; it has no git history and no commit, so the change is given as a diff, and the files after the change are in the workspace. There is no verify command output for this change. The app keeps the user signed in between launches by saving the session it gets from `signIn`. `src/core/secure-storage.ts` is the project's secure-storage wrapper.

```diff
diff --git a/src/features/auth/session-store.ts b/src/features/auth/session-store.ts
new file mode 100644
--- /dev/null
+++ b/src/features/auth/session-store.ts
@@ -0,0 +1,13 @@
+import AsyncStorage from '@react-native-async-storage/async-storage';
+import { Session } from './api';
+
+const SESSION_KEY = 'session';
+
+export async function rememberSession(session: Session): Promise<void> {
+  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
+}
+
+export async function restoreSession(): Promise<Session | undefined> {
+  const raw = await AsyncStorage.getItem(SESSION_KEY);
+  return raw ? (JSON.parse(raw) as Session) : undefined;
+}
```
END BRIEF
