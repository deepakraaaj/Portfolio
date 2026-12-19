import "server-only";

export interface AppBuild {
  id: string;
  label: string;
  owner: string;
  repo: string;
  asset: RegExp;
}

const owner = "deepakraaaj";
const apk = (repo: string, asset: RegExp = /\.apk$/): AppBuild => ({
  id: "android", label: "Android APK", owner, repo, asset,
});

export const builds: Record<string, AppBuild[]> = {
  syncatch: [
    apk("SynCatch"),
    { id: "linux", label: "Linux (.deb)", owner, repo: "SynCatch", asset: /_amd64\.deb$/ },
    { id: "windows", label: "Windows (.exe)", owner, repo: "SynCatch", asset: /-setup\.exe$/ },
  ],
  thodari: [apk("GroupTrace", /^Thodari-v.*\.apk$/)],
  knightscope: [apk("knightscope")],
  omnidot: [apk("OmniDot")],
  gallery: [apk("gallery")],
};
