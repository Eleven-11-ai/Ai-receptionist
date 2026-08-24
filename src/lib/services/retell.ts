/**
 * Retell is infrastructure under our product.
 * Phase 1: interface + mapping helpers only — no API calls.
 */

export interface RetellAgentMapping {
  businessId: string;
  retellAgentId: string | null;
  retellPhoneNumber: string | null;
  syncStatus: "pending" | "synced" | "error" | "suspended";
}

export interface RetellProvisioningInput {
  businessId: string;
  businessName: string;
  greeting: string;
  voice: string;
  languages: string[];
  transferNumber?: string | null;
}

export interface RetellVoiceProvider {
  /** Provision a dedicated agent per business — never share across tenants */
  provisionAgent(input: RetellProvisioningInput): Promise<RetellAgentMapping>;
  syncAgent(businessId: string): Promise<RetellAgentMapping>;
  suspendAgent(businessId: string): Promise<void>;
  /** Soft-suspend on cancelled/past_due after grace — do not delete immediately */
  reactivateAgent(businessId: string): Promise<void>;
}

export class RetellVoiceProviderStub implements RetellVoiceProvider {
  async provisionAgent(
    input: RetellProvisioningInput,
  ): Promise<RetellAgentMapping> {
    return {
      businessId: input.businessId,
      retellAgentId: null,
      retellPhoneNumber: null,
      syncStatus: "pending",
    };
  }

  async syncAgent(businessId: string): Promise<RetellAgentMapping> {
    return {
      businessId,
      retellAgentId: null,
      retellPhoneNumber: null,
      syncStatus: "pending",
    };
  }

  async suspendAgent(): Promise<void> {
    return;
  }

  async reactivateAgent(): Promise<void> {
    return;
  }
}

export function createRetellProvider(): RetellVoiceProvider {
  return new RetellVoiceProviderStub();
}
