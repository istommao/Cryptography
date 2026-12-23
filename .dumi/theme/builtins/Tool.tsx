import React from 'react';
import { Entry } from '../../../src/registry';
import '../../../src/kit/kit.less';

/** Markdown 内嵌：<Tool name="板块/键名"></Tool> */
export default ({ name }: { name: string }) => <Entry kind="tools" name={name} />;
