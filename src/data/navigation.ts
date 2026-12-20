export type FolderId = "active-jobs" | "client-brief" | "archive" | "readme";

export type FolderItem = {
  id: FolderId;
  /** File-system style label shown on desktop. */
  label: string;
  /** Friendlier label for small screens. */
  mobileLabel: string;
  badge: string;
  hint: string;
  href: `/${string}`;
  kind: "folder" | "file";
  locked?: boolean;
};

export const folders: FolderItem[] = [
  {
    id: "active-jobs",
    label: "01_ACTIVE_JOBS",
    mobileLabel: "Current episode",
    badge: "#01",
    hint: "Shelsky's, reimagined. Vote on it.",
    href: "/active-jobs",
    kind: "folder",
  },
  {
    id: "client-brief",
    label: "02_CLIENT_BRIEF",
    mobileLabel: "Work with Milo",
    badge: "START A PROJECT",
    hint: "Website, merch or identity for your shop.",
    href: "/client-brief",
    kind: "folder",
  },
  {
    id: "archive",
    label: "00_ARCHIVE",
    mobileLabel: "Archive",
    badge: "LOCKED",
    hint: "Restricted. Four digits.",
    href: "/archive",
    kind: "folder",
    locked: true,
  },
  {
    id: "readme",
    label: "README.txt",
    mobileLabel: "About the studio",
    badge: "ABOUT THE STUDIO",
    hint: "Who Milo is and how this works.",
    href: "/readme",
    kind: "file",
  },
];

/** Uppercase/legacy aliases used in campaign materials, redirected in src/proxy.ts. */
export const canonicalRoutes = ["/active-jobs", "/client-brief", "/archive", "/readme"] as const;
