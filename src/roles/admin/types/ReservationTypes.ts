export interface ReservationCommand {
  ReservationName?: string; // required for update/delete, optional for create
  Accounts?: string; // e.g. "physcode1,physcode2" or "-physcode1,-physcode2"
  BurstBuffer?: string; // e.g. "datawarp:2TB", "100GB"
  CoreCnt?: number; // number of cores to reserve
  Licenses?: string; // e.g. "foo:4,bar"
  MaxStartDelay?: string; // e.g. "10:00", "1-02:00:00"
  NodeCnt?: string; // e.g. "4", "4,8"
  Nodes?: string; // e.g. "lx[10-20]", "ALL"
  StartTime?: string; // e.g. "2025-08-19T10:00:00", "now+10minutes"
  EndTime?: string; // e.g. "2025-08-19T12:00:00"
  Duration?: string; // e.g. "2:00:00", "UNLIMITED"
  PartitionName?: string; // e.g. "normal"
  Flags?: string; // e.g. "MAINT,DAILY,IGNORE_JOBS"
  Features?: string; // e.g. "knl&a2a&flat"
  Groups?: string; // e.g. "bio,chem"
  Users?: string; // e.g. "jones1,smith2" or "-jones1,-smith2"
  TRES?: string; // e.g. "cpu=5,bb/cray=4,license/iop1=1"
  TRESPerNode?: string; // e.g. "gres/gpu:a100=2"
  PurgeComp?: string; // e.g. "10:00"
  // Add other options as needed from the documentation
}
export interface Reservation {
  accounts: string;
  burst_buffer: string;
  core_count: number;
  core_specializations: { node: string; core: string }[];
  end_time: { set: boolean; infinite: boolean; number: number };
  features: string;
  flags: string[];
  groups: string;
  licenses: string;
  max_start_delay: number;
  name: string;
  node_count: number;
  node_list: string;
  partition: string;
  purge_completed: { time: { set: boolean; infinite: boolean; number: number } };
  start_time: { set: boolean; infinite: boolean; number: number };
  watts: { set: boolean; infinite: boolean; number: number };
  tres: string;
  users: string;
}
