const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");

const proto = grpc.loadPackageDefinition(
    protoLoader.loadSync(__dirname + "/ReservationService.proto")
);

const client = new proto.ReservationService(
    "127.0.0.1:50051",
    grpc.credentials.createInsecure()
);

function appeler(methode, data) {
    return new Promise((resolve, reject) => {
        client[methode](data, (error, response) => {
            if (error) reject(error);
            else resolve(response);
        });
    });
}

async function main() {
    try {
        const roomId = "ROOM-101";
        const start = "2026-12-09T09:00:00Z";
        const end = "2026-12-09T10:00:00Z";

        const disponibilite = await appeler("CheckAvailability", { roomId, start, end });
        console.log("Disponibilité :", disponibilite);

        if (disponibilite.available) {
            const reservation = await appeler("CreateReservation", {
                roomId,
                reservedBy: "Alma",
                start,
                end
            });
            console.log("Réservation créée :", reservation);
        } else {
            console.log("Salle indisponible");
        }
    } catch (error) {
        console.error("Erreur gRPC :", error.code, error.details);
    } finally {
        client.close();
    }
}

main();