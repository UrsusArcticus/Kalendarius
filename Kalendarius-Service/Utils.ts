
export function status(status : boolean, info : string = "") {
	if ( info == "" ) {
		return {status: status ? "success" : "error"}
	}
	return {status: status ? "success" : "error", info: info}
}