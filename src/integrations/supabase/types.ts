export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      asaas_payment_events: {
        Row: {
          event_type: string
          id: string
          order_id: string
          received_at: string
        }
        ComputedFields: never
        Insert: {
          event_type: string
          id: string
          order_id: string
          received_at?: string
        }
        Update: {
          event_type?: string
          id?: string
          order_id?: string
          received_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "asaas_payment_events_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "course_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      course_order_items: {
        Row: {
          course_id: string
          course_title: string
          created_at: string
          enrollment_size: string
          id: string
          meetings: number
          order_id: string
          participant_count: number
          unit_amount: number
        }
        ComputedFields: never
        Insert: {
          course_id: string
          course_title: string
          created_at?: string
          enrollment_size: string
          id?: string
          meetings: number
          order_id: string
          participant_count: number
          unit_amount: number
        }
        Update: {
          course_id?: string
          course_title?: string
          created_at?: string
          enrollment_size?: string
          id?: string
          meetings?: number
          order_id?: string
          participant_count?: number
          unit_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "course_order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "course_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      course_orders: {
        Row: {
          asaas_customer_id: string | null
          asaas_installment_id: string | null
          asaas_payment_id: string | null
          bank_slip_url: string | null
          billing_type: string
          created_at: string
          customer_cpf_cnpj: string
          customer_email: string
          customer_mobile_phone: string
          customer_name: string
          due_date: string | null
          id: string
          installment_count: number
          invoice_url: string | null
          last_status_check_at: string | null
          paid_at: string | null
          partner_name: string | null
          status: string
          status_token: string
          total_amount: number
          updated_at: string
          voucher_used: boolean
        }
        ComputedFields: never
        Insert: {
          asaas_customer_id?: string | null
          asaas_installment_id?: string | null
          asaas_payment_id?: string | null
          bank_slip_url?: string | null
          billing_type: string
          created_at?: string
          customer_cpf_cnpj: string
          customer_email: string
          customer_mobile_phone: string
          customer_name: string
          due_date?: string | null
          id?: string
          installment_count?: number
          invoice_url?: string | null
          last_status_check_at?: string | null
          paid_at?: string | null
          partner_name?: string | null
          status?: string
          status_token?: string
          total_amount: number
          updated_at?: string
          voucher_used?: boolean
        }
        Update: {
          asaas_customer_id?: string | null
          asaas_installment_id?: string | null
          asaas_payment_id?: string | null
          bank_slip_url?: string | null
          billing_type?: string
          created_at?: string
          customer_cpf_cnpj?: string
          customer_email?: string
          customer_mobile_phone?: string
          customer_name?: string
          due_date?: string | null
          id?: string
          installment_count?: number
          invoice_url?: string | null
          last_status_check_at?: string | null
          paid_at?: string | null
          partner_name?: string | null
          status?: string
          status_token?: string
          total_amount?: number
          updated_at?: string
          voucher_used?: boolean
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      process_asaas_order_event: {
        Args: {
          p_event_id: string
          p_installment_id: string
          p_order_id: string
          p_original_value: number
          p_payment_id: string
          p_payment_status: string
          p_value: number
        }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
