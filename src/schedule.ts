// Planification quotidienne sans dépendance : exécute une tâche chaque jour à HH:MM (heure locale du Pi)

const parseTime = (time: string): [number, number] => {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
  if (!match)
    throw new Error(`Heure invalide « ${time} » (format attendu HH:MM)`);
  return [Number(match[1]), Number(match[2])];
};

const msUntilNext = (hours: number, minutes: number): number => {
  const now = new Date();
  const next = new Date(now);
  next.setHours(hours, minutes, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 1);
  return next.getTime() - now.getTime();
};

export const scheduleDaily = (
  time: string,
  task: () => Promise<void>,
): void => {
  const [hours, minutes] = parseTime(time);
  const arm = (): void => {
    const delay = msUntilNext(hours, minutes);
    console.log(
      `⏰ Prochain envoi auto : ${new Date(Date.now() + delay).toLocaleString("fr-FR")}`,
    );
    // Réarmement après chaque exécution : recalcule le délai (changement d'heure été/hiver)
    setTimeout(() => {
      task()
        .catch((e) =>
          console.error(
            `❌ Tâche planifiée : ${e instanceof Error ? e.message : String(e)}`,
          ),
        )
        .finally(arm);
    }, delay);
  };
  arm();
};
