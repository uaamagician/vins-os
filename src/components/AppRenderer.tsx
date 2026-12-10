import { AppId } from "@/lib/types";
import MailApp from "./apps/MailApp";
import BrowserApp from "./apps/BrowserApp";
import NotesApp from "./apps/NotesApp";
import TerminalApp from "./apps/TerminalApp";
import ChatApp from "./apps/ChatApp";
import AssistantApp from "./apps/AssistantApp";
import FolderApp from "./apps/FolderApp";
import TrashApp from "./apps/TrashApp";
import WalletApp from "./apps/WalletApp";
import SettingsApp from "./apps/SettingsApp";
import StoreApp from "./apps/StoreApp";
import ViewerApp from "./apps/ViewerApp";
import ArchiveApp from "./apps/ArchiveApp";
import AntivirusApp from "./apps/AntivirusApp";
import MusicApp from "./apps/MusicApp";
import GigsApp from "./apps/GigsApp";
import KnowledgeApp from "./apps/KnowledgeApp";
import MinesApp from "./apps/MinesApp";
import SnakeApp from "./apps/SnakeApp";
import PaintApp from "./apps/PaintApp";
import PomodoroApp from "./apps/PomodoroApp";
import MonitorApp from "./apps/MonitorApp";

export default function AppRenderer({ appId }: { appId: AppId }) {
  switch (appId) {
    case "knowledge":
      return <KnowledgeApp />;
    case "mail":
      return <MailApp />;
    case "browser":
      return <BrowserApp />;
    case "notes":
      return <NotesApp />;
    case "terminal":
      return <TerminalApp />;
    case "assistant":
      return <AssistantApp />;
    case "chat":
      return <ChatApp />;
    case "folder":
      return <FolderApp />;
    case "trash":
      return <TrashApp />;
    case "wallet":
      return <WalletApp />;
    case "settings":
      return <SettingsApp />;
    case "store":
      return <StoreApp />;
    case "viewer":
      return <ViewerApp />;
    case "archive":
      return <ArchiveApp />;
    case "antivirus":
      return <AntivirusApp />;
    case "music":
      return <MusicApp />;
    case "gigs":
      return <GigsApp />;
    case "mines":
      return <MinesApp />;
    case "snake":
      return <SnakeApp />;
    case "paint":
      return <PaintApp />;
    case "pomodoro":
      return <PomodoroApp />;
    case "monitor":
      return <MonitorApp />;
    default:
      return null;
  }
}
