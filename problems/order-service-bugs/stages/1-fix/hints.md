Follow each request from the router into the service and the repository. The router's job is to translate:
requests into service calls, and errors into status codes. Which layer should decide that an order doesn't exist,
or that it was already cancelled? Remember that the mobile app isn't the only caller of the service.
