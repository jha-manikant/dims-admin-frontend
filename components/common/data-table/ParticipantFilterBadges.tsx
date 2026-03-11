import { Typography } from "@/components/ui/typography";
import { X } from "lucide-react";
import { HoverValueList } from "../HoverValueList";
import { Badge } from "../../ui/badge";

interface Participant {
  id: string | number;
  name: string;
}

interface ParticipantFilterBadgesProps {
  backgroundColor?: string;
  participants?: Participant[];
  onRemove?: (id: string | number) => void;
}

const ParticipantFilterBadges = ({
  backgroundColor = "bg-[#F4F6F8]",
  participants,
  onRemove = () => {},
}: ParticipantFilterBadgesProps) => {
  if (participants && participants.length === 0) {
    return null;
  }

  const MAX_VISIBLE = 5;
  const visibleParticipants = participants?.slice(0, MAX_VISIBLE) || [];
  const remainingCount = participants
    ? Math.max(0, participants.length - MAX_VISIBLE)
    : 0;
  const remainingParticipants = participants?.slice(MAX_VISIBLE) || [];
  const remainingNames = remainingParticipants.map((p) => p.name);

  if (visibleParticipants.length <= 0) {
    return null;
  }

  return (
    <div className="flex gap-2 flex-wrap">
      {visibleParticipants.map((participant) => (
        <Badge
          key={participant.id}
          variant="outline"
          className={`flex items-center gap-2 rounded-full px-2 py-0.5 ${backgroundColor}`}
        >
          <Typography size="xs" weight="normal" color="default">
            {participant.name}
          </Typography>
          <X
            className="w-3 h-3 text-secondary cursor-pointer hover:text-dims-text-dark transition-colors"
            onClick={() => onRemove(participant.id)}
          />
        </Badge>
      ))}
      {remainingCount > 0 && (
        <HoverValueList
          trigger={
            <Badge
              variant="outline"
              className={`flex items-center gap-2 rounded-full px-2 py-0.5 bg-secondary cursor-pointer`}
            >
              <Typography size="xs" weight="normal" className="text-white">
                +{remainingCount} more
              </Typography>
            </Badge>
          }
          values={remainingNames}
          align="left"
        />
      )}
    </div>
  );
};

export default ParticipantFilterBadges;
