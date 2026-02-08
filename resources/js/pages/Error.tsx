import ErrorPage from "@/components/ErrorPage";

interface Props {
    status: number;
}

const Error = ({ status }: Props) => {
    return <ErrorPage status={status} />;
};

export default Error;
