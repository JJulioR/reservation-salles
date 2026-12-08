const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const { checkAvailability, createReservation } = require('./db');
const packageDef = protoLoader.loadSync('ReservationService.proto');
const proto = grpc.loadPackageDefinition(packageDef);

function mapErrorToGrpc(err) {
  if (err.status === 400) {
    return { code: grpc.status.INVALID_ARGUMENT, message: err.message };
  }
  if (err.status === 404) {
    return { code: grpc.status.NOT_FOUND, message: err.message };
  }
  if (err.status === 409) {
    return { code: grpc.status.ALREADY_EXISTS, message: err.message };
  }
  return { code: grpc.status.INTERNAL, message: err.message || 'Erreur interne' };
}

async function CheckAvailability(call, callback) {
  try {
    const resultat = await checkAvailability(call.request);
    callback(null, resultat);
  } catch (err) {
    callback(mapErrorToGrpc(err));
  }
}

async function CreateReservation(call, callback) {
  try {
    const reservation = await createReservation(call.request);
    callback(null, {
      id: reservation._id,
      roomId: reservation.roomId,
      reservedBy: reservation.reservedBy,
      start: reservation.start,
      end: reservation.end
    });
  } catch (err) {
    callback(mapErrorToGrpc(err));
  }
}

function startGrpcServer(port) {
  const server = new grpc.Server();
  server.addService(proto.ReservationService.service, {
    CheckAvailability,
    CreateReservation
  });

  server.bindAsync(
    `127.0.0.1:50051`,
    grpc.ServerCredentials.createInsecure(),
    (err) => {
      if (err) {
        console.error('Erreur démarrage gRPC :', err);
        return;
      }
      console.log(`Serveur gRPC lancé sur le port 50051`);
    }
  );
}

module.exports = { startGrpcServer };