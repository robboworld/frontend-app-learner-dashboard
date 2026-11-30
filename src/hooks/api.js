import React from 'react';

import { AppContext } from '@edx/frontend-platform/react';

import { RequestKeys } from 'data/constants/requests';
import { post } from 'data/services/lms/utils';
import api from 'data/services/lms/api';

// Named imports avoid incomplete namespace from circular init.
import {
  useCardCourseRunData,
  useCardCreditData,
  useCardEntitlementData,
  useClearRequest,
  useEmailConfirmationData,
  useLoadCourseProgress,
  useLoadData,
  useMakeNetworkRequest,
} from 'data/redux/hooks';
import * as module from './api';

export const useNetworkRequest = (action, args) => {
  const makeNetworkRequest = useMakeNetworkRequest();
  return (...actionsArgs) => makeNetworkRequest({
    promise: action(...actionsArgs),
    ...args,
  });
};

/**
 * Robbo: the cards show first; the progress init could not take from the cache (progressPending)
 * follows from robbo_progress. Without it the placeholders just go away.
 */
export const useLoadRobboProgress = () => {
  const loadCourseProgress = useLoadCourseProgress();
  return (data, user) => {
    if (!data?.courses?.some((course) => course.courseRun?.progressPending)) {
      return;
    }
    api.loadRobboProgress({ user })
      .then(({ data: { progress } }) => loadCourseProgress(progress || {}))
      .catch(() => loadCourseProgress({}));
  };
};

/**
 * initialize the app, loading ora and course metadata from the api, and loading the initial
 * submission list data.
 */
export const useInitializeApp = () => {
  const loadData = useLoadData();
  const loadRobboProgress = module.useLoadRobboProgress();
  return module.useNetworkRequest(api.initializeList, {
    requestKey: RequestKeys.initialize,
    onSuccess: ({ data }) => {
      loadData(data);
      loadRobboProgress(data);
    },
  });
};

export const useNewEntitlementEnrollment = (cardId) => {
  const { uuid } = useCardEntitlementData(cardId);
  const onSuccess = module.useInitializeApp();
  return module.useNetworkRequest(
    (selection) => api.updateEntitlementEnrollment({ uuid, courseId: selection }),
    { onSuccess, requestKey: RequestKeys.newEntitlementEnrollment },
  );
};

export const useSwitchEntitlementEnrollment = (cardId) => {
  const { uuid } = useCardEntitlementData(cardId);
  const onSuccess = module.useInitializeApp();
  const action = (selection) => api.updateEntitlementEnrollment({ uuid, courseId: selection });
  return module.useNetworkRequest(
    action,
    { onSuccess, requestKey: RequestKeys.switchEntitlementSession },
  );
};

export const useLeaveEntitlementSession = (cardId) => {
  const { uuid, isRefundable } = useCardEntitlementData(cardId);
  const onSuccess = module.useInitializeApp();
  return module.useNetworkRequest(
    () => api.deleteEntitlementEnrollment({ uuid, isRefundable }),
    { onSuccess, requestKey: RequestKeys.leaveEntitlementSession },
  );
};

export const useUnenrollFromCourse = (cardId) => {
  const { courseId } = useCardCourseRunData(cardId);
  return module.useNetworkRequest(
    () => api.unenrollFromCourse({ courseId }),
    { requestKey: RequestKeys.unenrollFromCourse },
  );
};

// Robbo: a lost answer must not keep the learner in the course, so a failure stays silent.
export const useSendUnenrollReason = (cardId) => {
  const { courseId } = useCardCourseRunData(cardId);
  return (reason) => api.sendUnenrollReason({ courseId, reason }).catch(() => {});
};

export const useMasqueradeAs = () => {
  const loadData = useLoadData();
  const loadRobboProgress = module.useLoadRobboProgress();
  // The action and its onSuccess come from the same call, so they share the user.
  let masqueradeUser;
  return module.useNetworkRequest(
    (user) => {
      masqueradeUser = user;
      return api.initializeList({ user });
    },
    {
      onSuccess: ({ data }) => {
        loadData(data);
        loadRobboProgress(data, masqueradeUser);
      },
      requestKey: RequestKeys.masquerade,
    },
  );
};

export const useClearMasquerade = () => {
  const clearRequest = useClearRequest();
  const initializeApp = module.useInitializeApp();
  return () => {
    clearRequest(RequestKeys.masquerade);
    initializeApp();
  };
};

export const useUpdateEmailSettings = (cardId) => {
  const { courseId } = useCardCourseRunData(cardId);
  return module.useNetworkRequest(
    (enable) => api.updateEmailSettings({ courseId, enable }),
    { requestKey: RequestKeys.updateEmailSettings },
  );
};

export const useSendConfirmEmail = () => {
  const { sendEmailUrl } = useEmailConfirmationData();
  return () => post(sendEmailUrl);
};

export const useCreateCreditRequest = (cardId) => {
  const { providerId } = useCardCreditData(cardId);
  const { authenticatedUser: { username } } = React.useContext(AppContext);
  const { courseId } = useCardCourseRunData(cardId);
  return () => api.createCreditRequest({ providerId, courseId, username });
};
