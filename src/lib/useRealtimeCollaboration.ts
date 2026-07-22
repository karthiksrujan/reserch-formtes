import React, { useState, useEffect, useCallback, useRef } from "react";
import { ResearchPaper, PeerComment, Collaborator } from "../types";

export interface RealtimeUser {
  id: string;
  name: string;
  avatar: string;
  role: "Lead Author" | "Co-Author" | "Peer Reviewer" | "Advisor";
  color: string;
  activeSectionId?: string;
  cursorOffset?: number;
  selectionRange?: { start: number; end: number };
  lastActive: string;
}

export interface ActivityFeedItem {
  id: string;
  user: string;
  avatar: string;
  action: string;
  timestamp: string;
}

const DEFAULT_AVATARS = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&auto=format&fit=crop&q=80",
];

const DISTINCT_COLORS = [
  "#D4AF37", // Scholar Gold
  "#6366f1", // Indigo
  "#10b981", // Emerald
  "#f59e0b", // Amber
  "#ec4899", // Pink
  "#06b6d4", // Cyan
];

export function useRealtimeCollaboration(
  paper: ResearchPaper,
  setPaper: React.Dispatch<React.SetStateAction<ResearchPaper>>
) {
  const [isConnected, setIsConnected] = useState(false);
  const [pingMs, setPingMs] = useState<number | null>(null);
  const [participants, setParticipants] = useState<RealtimeUser[]>([]);
  const [activityFeed, setActivityFeed] = useState<ActivityFeedItem[]>([]);
  const [simulatedAuthors, setSimulatedAuthors] = useState<RealtimeUser[]>([]);

  // Local User State
  const [localUser, setLocalUser] = useState<RealtimeUser>(() => {
    const saved = localStorage.getItem("logos_scholar_user");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        /* ignore */
      }
    }
    const randomId = `user-${Math.floor(Math.random() * 8999 + 1000)}`;
    const randomColor = DISTINCT_COLORS[Math.floor(Math.random() * DISTINCT_COLORS.length)];
    const randomAvatar = DEFAULT_AVATARS[Math.floor(Math.random() * DEFAULT_AVATARS.length)];
    return {
      id: randomId,
      name: "Dr. Scholar (You)",
      avatar: randomAvatar,
      role: "Lead Author",
      color: randomColor,
      activeSectionId: paper.sections[0]?.id || "",
      lastActive: "Just now",
    };
  });

  const wsRef = useRef<WebSocket | null>(null);
  const pingIntervalRef = useRef<any>(null);
  const simulatedIntervalRef = useRef<any>(null);
  const isRemoteUpdateRef = useRef(false);

  const roomId = paper.metadata.id || "logos-paper-default";

  // Persist Local User
  useEffect(() => {
    localStorage.setItem("logos_scholar_user", JSON.stringify(localUser));
  }, [localUser]);

  // Connect to WebSocket Server
  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}`;

    let socket: WebSocket;
    try {
      socket = new WebSocket(wsUrl);
      wsRef.current = socket;
    } catch (err) {
      console.warn("WebSocket initialization failed:", err);
      return;
    }

    socket.onopen = () => {
      setIsConnected(true);
      // Join Room
      socket.send(
        JSON.stringify({
          type: "JOIN_ROOM",
          roomId,
          user: localUser,
        })
      );

      // Start ping heartbeat
      pingIntervalRef.current = setInterval(() => {
        if (socket.readyState === WebSocket.OPEN) {
          const t0 = Date.now();
          socket.send(JSON.stringify({ type: "PING" }));
          (socket as any)._pingStart = t0;
        }
      }, 10000);
    };

    socket.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);

        if (msg.type === "PONG") {
          const t0 = (socket as any)._pingStart;
          if (t0) setPingMs(Date.now() - t0);
        } else if (msg.type === "ROOM_STATE") {
          if (msg.participants) {
            setParticipants(msg.participants);
          }
          if (msg.activityFeed) {
            setActivityFeed(msg.activityFeed);
          }
        } else if (msg.type === "USER_JOINED") {
          if (msg.participants) setParticipants(msg.participants);
          if (msg.activity) {
            setActivityFeed((prev) => [msg.activity, ...prev].slice(0, 50));
          }
        } else if (msg.type === "USER_LEFT") {
          if (msg.participants) setParticipants(msg.participants);
          if (msg.activity) {
            setActivityFeed((prev) => [msg.activity, ...prev].slice(0, 50));
          }
        } else if (msg.type === "DOCUMENT_UPDATED") {
          isRemoteUpdateRef.current = true;
          const { sectionId, content, field, paperUpdate, activity } = msg;

          if (paperUpdate) {
            setPaper(paperUpdate);
          } else if (sectionId && content !== undefined) {
            setPaper((prev) => ({
              ...prev,
              sections: prev.sections.map((sec) =>
                sec.id === sectionId
                  ? {
                      ...sec,
                      content: field === "title" ? sec.content : content,
                      title: field === "title" ? content : sec.title,
                      wordCount: content.trim().split(/\s+/).filter(Boolean).length,
                    }
                  : sec
              ),
            }));
          }

          if (activity) {
            setActivityFeed((prev) => [activity, ...prev].slice(0, 50));
          }

          setTimeout(() => {
            isRemoteUpdateRef.current = false;
          }, 50);
        } else if (msg.type === "CURSOR_UPDATED") {
          const { userId, activeSectionId, cursorOffset, selectionRange, user } = msg;
          setParticipants((prev) =>
            prev.map((p) =>
              p.id === userId
                ? {
                    ...p,
                    activeSectionId,
                    cursorOffset,
                    selectionRange,
                    lastActive: "Just now",
                    name: user?.name || p.name,
                  }
                : p
            )
          );
        } else if (msg.type === "COMMENT_ADDED") {
          if (msg.comment) {
            setPaper((prev) => ({
              ...prev,
              comments: [msg.comment, ...prev.comments.filter((c) => c.id !== msg.comment.id)],
            }));
          }
        }
      } catch (err) {
        console.error("Error processing WS message:", err);
      }
    };

    socket.onclose = () => {
      setIsConnected(false);
      setPingMs(null);
      if (pingIntervalRef.current) clearInterval(pingIntervalRef.current);
    };

    socket.onerror = (err) => {
      console.warn("WebSocket error:", err);
      setIsConnected(false);
    };

    return () => {
      if (pingIntervalRef.current) clearInterval(pingIntervalRef.current);
      if (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING) {
        socket.close();
      }
    };
  }, [roomId]);

  // Send Edit Section
  const sendEditSection = useCallback(
    (
      sectionId: string,
      content: string,
      field: string = "content",
      fullPaperUpdate?: ResearchPaper,
      activityMessage?: string
    ) => {
      if (isRemoteUpdateRef.current) return;

      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            type: "EDIT_SECTION",
            roomId,
            sectionId,
            content,
            field,
            paperUpdate: fullPaperUpdate,
            activityMessage,
          })
        );
      }
    },
    [roomId]
  );

  // Send Cursor Position
  const sendCursorPosition = useCallback(
    (
      sectionId: string,
      cursorOffset: number,
      selectionRange?: { start: number; end: number }
    ) => {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            type: "CURSOR_MOVE",
            roomId,
            sectionId,
            cursorOffset,
            selectionRange,
          })
        );
      }

      // Update local state active section
      setLocalUser((prev) => ({
        ...prev,
        activeSectionId: sectionId,
        cursorOffset,
        selectionRange,
      }));
    },
    [roomId]
  );

  // Send Comment
  const sendComment = useCallback(
    (comment: PeerComment) => {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            type: "ADD_COMMENT",
            roomId,
            comment,
          })
        );
      }
    },
    [roomId]
  );

  // Update Local User Info
  const updateLocalUser = useCallback(
    (userUpdates: Partial<RealtimeUser>) => {
      setLocalUser((prev) => {
        const updated = { ...prev, ...userUpdates };
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          wsRef.current.send(
            JSON.stringify({
              type: "JOIN_ROOM",
              roomId,
              user: updated,
            })
          );
        }
        return updated;
      });
    },
    [roomId]
  );

  // Simulated Co-Author / Demo Collaborators Generator
  const addSimulatedCoAuthor = useCallback(() => {
    const simNames = [
      "Dr. Elena Rostova",
      "Prof. Marcus Vance",
      "Dr. Aisha Patel",
      "Dr. Liam O'Connor",
      "Prof. Kenji Takahashi",
    ];
    const roles: Array<"Co-Author" | "Peer Reviewer" | "Advisor"> = ["Co-Author", "Peer Reviewer", "Advisor"];

    const existingNames = new Set([...participants.map((p) => p.name), ...simulatedAuthors.map((s) => s.name)]);
    const availableName = simNames.find((n) => !existingNames.has(n)) || `Dr. Collaborator ${simulatedAuthors.length + 1}`;

    const newSimUser: RealtimeUser = {
      id: `sim-${Date.now()}`,
      name: availableName,
      avatar: DEFAULT_AVATARS[simulatedAuthors.length % DEFAULT_AVATARS.length],
      role: roles[simulatedAuthors.length % roles.length],
      color: DISTINCT_COLORS[(simulatedAuthors.length + 2) % DISTINCT_COLORS.length],
      activeSectionId: paper.sections[1]?.id || paper.sections[0]?.id || "",
      cursorOffset: 45,
      lastActive: "Active now",
    };

    setSimulatedAuthors((prev) => [...prev, newSimUser]);
    setParticipants((prev) => [...prev, newSimUser]);

    // Add activity log
    const actItem: ActivityFeedItem = {
      id: `act-sim-${Date.now()}`,
      user: newSimUser.name,
      avatar: newSimUser.avatar,
      action: "joined room as interactive simulated co-author",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setActivityFeed((prev) => [actItem, ...prev]);
  }, [participants, simulatedAuthors, paper.sections]);

  // Handle Simulated Co-Author live typing & cursor movement ticks
  useEffect(() => {
    if (simulatedAuthors.length === 0) return;

    simulatedIntervalRef.current = setInterval(() => {
      if (paper.sections.length === 0) return;

      setSimulatedAuthors((prevSims) => {
        return prevSims.map((sim) => {
          // Randomly move cursor or type
          const targetSecIndex = Math.floor(Math.random() * paper.sections.length);
          const targetSec = paper.sections[targetSecIndex];
          const newOffset = Math.floor(Math.random() * Math.max(10, (targetSec?.content?.length || 50)));

          // Update participant list
          setParticipants((allP) =>
            allP.map((p) =>
              p.id === sim.id
                ? {
                    ...p,
                    activeSectionId: targetSec.id,
                    cursorOffset: newOffset,
                    lastActive: "Just now",
                  }
                : p
            )
          );

          return {
            ...sim,
            activeSectionId: targetSec.id,
            cursorOffset: newOffset,
            lastActive: "Just now",
          };
        });
      });
    }, 4000);

    return () => {
      if (simulatedIntervalRef.current) clearInterval(simulatedIntervalRef.current);
    };
  }, [simulatedAuthors, paper.sections]);

  // Combine real WS participants with local user if disconnected or alone
  const allActiveParticipants = Array.from(
    new Map([...participants, localUser].map((item) => [item.id, item])).values()
  );

  return {
    isConnected,
    pingMs,
    localUser,
    updateLocalUser,
    participants: allActiveParticipants,
    activityFeed,
    sendEditSection,
    sendCursorPosition,
    sendComment,
    addSimulatedCoAuthor,
    roomId,
  };
}
