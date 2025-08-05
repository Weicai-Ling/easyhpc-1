import { useEffect, useState } from "react";
import cockpit from "cockpit";

export const useClusterCount = (): number | null => {
    const [count, setCount] = useState<number | null>(null);

    useEffect(() => {
        const fetch = async () => {
            try {
                const result = await cockpit.spawn([
                    "sacctmgr",
                    "list",
                    "cluster",
                    "-n",
                    "format=cluster%30",
                ]);
                const lines = result.trim().split("\n")
                        .filter(line => line.trim() !== "");
                setCount(lines.length);
            } catch (err) {
                console.error("Failed to fetch cluster count:", err);
                setCount(0); // fallback
            }
        };

        fetch();
    }, []);

    return count;
};
