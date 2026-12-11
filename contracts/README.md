# Choosing an API contract

Start with the consumer and the operation. The existing Express HTTP API fits login, signup, email verification, and session cookies. Keep that contract while it meets the client’s needs.

| Use case                                                                       | Choice                               | What justifies it                                                                                                                    |
| ------------------------------------------------------------------------------ | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| A browser or third party needs a straightforward resource or action            | HTTP with JSON                       | Standard methods, status codes, cookies, and ordinary HTTP tooling fit the workflow.                                                 |
| Two independently deployed services need typed calls or streaming              | [gRPC with Protocol Buffers](proto/) | Both ends can run generated clients and servers, and the operation benefits from an explicit RPC boundary, deadlines, or streams.    |
| Producers and consumers exchange typed binary messages through a queue or file | [Protocol Buffers](proto/)           | A compact, evolvable message schema is useful even without a gRPC service.                                                           |
| Several clients repeatedly need different selections from related data         | [GraphQL](graphql/)                  | A shared query schema can reduce client-side request fan-out. The API team can own resolver authorization, batching, and query cost. |

Before adding a transport, identify its first producer and consumer, the concrete problem with the existing interface, and how clients will migrate when the contract changes. These directories hold source contracts when a feature adopts them.
