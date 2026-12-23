import React from 'react';
import { Entry } from '../../../src/registry';
import '../../../src/kit/kit.less';

/** Markdown 内嵌：<Fig name="板块/键名"></Fig> */
export default ({ name }: { name: string }) => <Entry kind="figures" name={name} />;
