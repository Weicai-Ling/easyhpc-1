// src/hooks/useUserRole.ts
import { useEffect, useState } from "react";
import cockpit from "cockpit";

export type Role = "User" | "Operator" | "Admin" | "Unknown";

export function useUserRole(): {
  user: string | null;
  role: Role;
  loading: boolean;
  error: string | null;
  } {
    const [user, setUser] = useState<string | null>(null);
    const [role, setRole] = useState<Role>("Unknown");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchRole() {
            try {
                // 🔹 Get username by running 'whoami'
                const whoami = await cockpit.spawn(["whoami"], { superuser: false });
                const username = whoami.trim();
                setUser(username);

                // 🔹 Query Slurm account role via sacctmgr
                const output = await cockpit.spawn([
                    "sudo", "sacctmgr",
                    "show", "user", username,
                    "format=User,AdminLevel",
                    "--noheader",
                    "--parsable2"
                ], { superuser: false });

                const line = output.trim().split("\n")
                        .find(l => l.startsWith(username));
                const slurmRole = line?.split("|")[1].trim().toLowerCase();

                switch (slurmRole) {
                case "administrator":
                    setRole("Admin");
                    break;
                case "operator":
                    setRole("Operator");
                    break;
                case "none":
                    setRole("User");
                    break;
                default:
                    setRole("Unknown");
                }
            } catch (err: any) {
                console.error("Error determining user role:", err);
                setError(err.message || "Unknown error");
                setRole("Unknown");
            } finally {
                setLoading(false);
            }
        }

        fetchRole();
    }, []);

    return { user, role, loading, error };
}
