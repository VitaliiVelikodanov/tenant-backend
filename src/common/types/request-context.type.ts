import { Request } from 'express';
import { AuthenticatedUserContext } from './tenant-context.type';

export interface RequestContext {
  requestId: string;
  brandId?: string;
  user?: AuthenticatedUserContext;
}

export type RequestWithContext = Request & {
  requestId?: string;
  brandId?: string;
  requestContext?: RequestContext;
  user?: AuthenticatedUserContext;
};
