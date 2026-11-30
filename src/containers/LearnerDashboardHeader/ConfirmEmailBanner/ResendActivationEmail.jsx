/**
 * Copyright (C) 2026 Robbo <https://robbo.ru>
 * SPDX-License-Identifier: AGPL-3.0-only
 * Part of the Robbo Open edX MFE overrides. See NOTICE at repository root.
 */
import React from 'react';

import { useIntl } from '@edx/frontend-platform/i18n';
import { Button } from '@openedx/paragon';

import { sendActivationEmail } from 'data/services/lms/api';

import messages from './messages';

// One letter a minute is enough: a second click would only send a duplicate.
const RESEND_PAUSE_MS = 60000;

const statusMessages = {
  sending: messages.resendSending,
  sent: messages.resendSent,
  error: messages.resendError,
};

export const ResendActivationEmail = () => {
  const { formatMessage } = useIntl();
  const [status, setStatus] = React.useState('idle');
  const [isPaused, setIsPaused] = React.useState(false);

  React.useEffect(() => {
    if (!isPaused) { return undefined; }
    const timer = setTimeout(() => setIsPaused(false), RESEND_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [isPaused]);

  const handleClick = () => {
    setStatus('sending');
    sendActivationEmail()
      .then(() => {
        setStatus('sent');
        setIsPaused(true);
      })
      .catch(() => setStatus('error'));
  };

  return (
    <span className="confirm-email-resend">
      <Button
        className="confirm-email-resend-button"
        variant="link"
        size="inline"
        disabled={isPaused || status === 'sending'}
        onClick={handleClick}
      >
        {formatMessage(messages.resendButton)}
      </Button>
      <span className="confirm-email-resend-status" role="status">
        {statusMessages[status] && formatMessage(statusMessages[status])}
      </span>
    </span>
  );
};
ResendActivationEmail.propTypes = {};

export default ResendActivationEmail;
