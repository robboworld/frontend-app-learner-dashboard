import React from 'react';
import PropTypes from 'prop-types';

import { useIntl } from '@edx/frontend-platform/i18n';
import {
  Button,
  Form,
  Stack,
} from '@openedx/paragon';

import constants from '../constants';
import messages from './messages';
import './ReasonPane.scss';

export const ReasonPane = ({
  handleClose,
  reason,
}) => {
  const { formatMessage } = useIntl();
  const option = (key) => (
    <Form.Radio key={key} value={key}>
      {formatMessage(constants.messages[key])}
    </Form.Radio>
  );
  return (
    <>
      <h4>{formatMessage(messages.reasonHeading)}</h4>
      <Form.RadioSet
        name="unenrollReason"
        onChange={reason.selectOption}
        value={reason.selected}
      >
        {constants.order.map(option)}
        <Form.Radio value={constants.reasonKeys.custom}>
          {formatMessage(constants.messages.customPlaceholder)}
        </Form.Radio>
      </Form.RadioSet>
      <p className="unenroll-reason-note small mt-3 mb-0">{formatMessage(messages.reasonNote)}</p>
      <Stack className="unenroll-reason-actions mt-3" gap={2}>
        <Button disabled={!reason.hasReason} onClick={reason.handleSubmit}>
          {formatMessage(messages.reasonSubmit)}
        </Button>
        <Button variant="tertiary" onClick={reason.handleSkip}>
          {formatMessage(messages.reasonSkip)}
        </Button>
        <Button variant="outline-primary" onClick={handleClose}>
          {formatMessage(messages.confirmCancel)}
        </Button>
      </Stack>
    </>
  );
};
ReasonPane.propTypes = {
  handleClose: PropTypes.func.isRequired,
  reason: PropTypes.shape({
    value: PropTypes.string,
    handleSkip: PropTypes.func,
    hasReason: PropTypes.bool,
    selectOption: PropTypes.func,
    selected: PropTypes.string,
    handleSubmit: PropTypes.func.isRequired,
  }).isRequired,
};

export default ReasonPane;
