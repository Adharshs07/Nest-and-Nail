import {
  getWorkerMeetingByIdAction,
  joinMeetingAction,
  leaveMeetingAction,
} from "@/app/actions/worker/meeting-actions";
import VideoCall from "@/app/components/containers/video-call/VideoCall";
import { ServiceResponseDTO } from "@/shared/types/serviceTypes";

export const dynamic = "force-dynamic";

export default async function WorkerVideoCallPage({
  params,
}: {
  params: Promise<{ roomId: string }>;
}) {
  const { roomId } = await params;
  const res = await getWorkerMeetingByIdAction(roomId);
  const meeting = res.data as ServiceResponseDTO | undefined;
  const clientName = meeting?.client?.name || "Client";
  const workerName = meeting?.worker?.name || "Worker";
  const workerAvatar =
    meeting?.worker?.profileImageUrl ||
    meeting?.worker?.profilePictureUrl ||
    null;
  const clientAvatar =
    meeting?.client?.profileImageUrl ||
    meeting?.client?.profilePictureUrl ||
    null;

  return (
    <VideoCall
      roomId={roomId}
      role="WORKER"
      workerName={workerName}
      clientName={clientName}
      workerAvatar={workerAvatar}
      clientAvatar={clientAvatar}
      onJoin={joinMeetingAction}
      onLeave={leaveMeetingAction}
    />
  );
}
