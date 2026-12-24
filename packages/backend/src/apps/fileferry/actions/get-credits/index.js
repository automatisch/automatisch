import defineAction from '../../../../helpers/define-action.js';
import { getCredits } from '../../common/api.js';

export default defineAction({
  name: 'Get credits',
  key: 'getCredits',
  description:
    'Gets the remaining storage in byte-days and download bandwidth in bytes.',
  arguments: [],
  async run($) {
    $.setActionItem({ raw: await getCredits($) });
  },
});
