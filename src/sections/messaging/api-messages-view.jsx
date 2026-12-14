import { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';

import Typography from '@mui/material/Typography';

import { useSearchParams } from 'src/routes/hooks';

import { DashboardContent } from 'src/layouts/dashboard';

import { ModuleLoading } from 'src/components/loading-screen';
import { WorkspacePageHeader } from 'src/components/workspace-page-header';
import { STAFF_PAGE_EYEBROW } from 'src/layouts/staff-page-eyebrows';
import { isStaffMemberAccount } from 'src/sections/staff-member/profile/staff-member-profile-store';

import { DashboardMessagesPanel } from './dashboard-messages-panel';
import { useConversationsMessaging } from './use-conversations-messaging';


export function ApiMessagesView({ groupByCategory = true } = {}) {
  const { user } = useSelector((state) => state.user);
  const isStaff = isStaffMemberAccount(user);
  const searchParams = useSearchParams();
  const participantId = searchParams.get('participantId') || '';
  const participantName = searchParams.get('name') || '';
  const participantEmail = searchParams.get('email') || '';
  const syncedParticipantRef = useRef('');

  const messaging = useConversationsMessaging({
    preferredParticipantId: participantId,
  });
  const { startDirectChat, initialLoading } = messaging;

  useEffect(() => {
    const id = String(participantId || '').trim();
    if (!id || initialLoading) return;
    if (syncedParticipantRef.current === id) return;

    syncedParticipantRef.current = id;
    startDirectChat({
      id,
      name: participantName || 'Contact',
      email: participantEmail || '',
    });
  }, [initialLoading, participantEmail, participantId, participantName, startDirectChat]);

  return (
    <DashboardContent
      maxWidth={false}
      sx={{
        px: { xs: 1, md: 1.5 },
        pb: { xs: 1, lg: 1.5 },
        minHeight: 0,
      }}
    >
      <WorkspacePageHeader
        eyebrow={isStaff ? STAFF_PAGE_EYEBROW.messages : undefined}
        title="Messages"
        description={
          isStaff
            ? 'Chat with customers and keep shift conversations in one place.'
            : undefined
        }
        sx={{ mb: 2, px: { xs: 0.5, md: 0.5 } }}
      />

      {messaging.apiErrorMessage ? (
        <Typography color="error" variant="body2" sx={{ mb: 2 }}>
          {messaging.apiErrorMessage}
        </Typography>
      ) : null}

      {messaging.initialLoading ? (
        <ModuleLoading />
      ) : (
        <DashboardMessagesPanel
          conversations={messaging.conversations}
          selectedConversationId={messaging.selectedConversationId}
          threadMessages={messaging.selectedMessages}
          onConversationsChange={messaging.onConversationsChange}
          onSendText={messaging.onSendText}
          onSendAttachmentMessage={messaging.onSendAttachment}
          onSelectConversation={messaging.onSelectConversation}
          onDeleteMessage={messaging.onDeleteMessage}
          onDeleteConversation={messaging.onDeleteConversation}
          disableAutoReply
          apiMode
          loading={messaging.initialLoading}
          messagesLoading={messaging.isMessagesFetching}
          sending={messaging.isSending}
          apiErrorMessage={messaging.apiErrorMessage}
          groupByCategory={groupByCategory}
          hasMoreConversations={messaging.hasMoreConversations}
          loadingMoreConversations={messaging.loadingMoreConversations}
          onLoadMoreConversations={messaging.loadMoreConversations}
          hasMoreMessages={messaging.hasMoreMessages}
          loadingMoreMessages={messaging.loadingMoreMessages}
          onLoadMoreMessages={messaging.loadMoreMessages}
        />
      )}
    </DashboardContent>
  );
}

export const MessagesView = ApiMessagesView;
