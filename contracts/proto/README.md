# Protocol Buffers and gRPC

Place a feature’s first schema under `<domain>/v1/*.proto`. Use a matching versioned protobuf package. Define messages for the data crossing the boundary; add a gRPC service when a caller needs remote operations. For example, a worker could consume a protobuf event from a queue without running a gRPC server.

Keep field numbers stable and reserve the numbers and names of deleted fields. Check schema changes against existing readers before regenerating clients. For RPCs, agree on deadlines, cancellation and retry behavior with the caller. Retry writes only when their idempotency contract allows it.
